// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// The runtime expressions and simple conditions of a scenario.
// An expression is $inputs.<name>, $steps.<step>.outputs.<name>, $statusCode or $response.body,
// the last with an optional #/<JSON pointer>. A condition joins comparisons with && and ||.
public final class ScenarioExpr {

  // What an expression reads while a step runs.
  public interface Context {
    Object input(String name);

    Object output(String step, String name);

    int statusCode();

    Object body();
  }

  private static final Pattern EMBEDDED = Pattern.compile("\\{(\\$[^}]*)}");

  private ScenarioExpr() {}

  // Why a text with expressions cannot be run, or null. known are the step ids it may refer to.
  public static String check(String text, java.util.Set<String> known) {
    if (text == null || !text.contains("$")) {
      return null;
    }
    List<String> parts = new ArrayList<>();
    if (text.startsWith("$")) {
      parts.add(text);
    } else {
      Matcher found = EMBEDDED.matcher(text);
      while (found.find()) {
        parts.add(found.group(1));
      }
      if (parts.isEmpty()) {
        return null;
      }
    }
    for (String part : parts) {
      if (!supported(part)) {
        return "expression "
            + part
            + " is not supported, use $inputs.<name>,"
            + " $steps.<step>.outputs.<name>, $statusCode or $response.body#/<pointer>";
      }
      String step = stepOf(part);
      if (step != null && !known.contains(step)) {
        return "step " + step + " is not an earlier step of this workflow";
      }
    }
    return null;
  }

  private static boolean supported(String part) {
    if (part.equals("$statusCode") || part.equals("$response.body")) {
      return true;
    }
    if (part.startsWith("$response.body#/")) {
      return part.indexOf(' ') < 0;
    }
    if (part.startsWith("$inputs.")) {
      return plain(part.substring("$inputs.".length()));
    }
    String step = stepOf(part);
    return step != null && plain(part.substring(part.indexOf(".outputs.") + ".outputs.".length()));
  }

  // The step an expression of the form $steps.<step>.outputs.<name> reads, or null.
  private static String stepOf(String part) {
    if (!part.startsWith("$steps.")) {
      return null;
    }
    int end = part.indexOf(".outputs.");
    if (end < 0) {
      return null;
    }
    String step = part.substring("$steps.".length(), end);
    return plain(step) && step.indexOf('.') < 0 ? step : null;
  }

  private static boolean plain(String text) {
    if (text.isEmpty()) {
      return false;
    }
    for (int i = 0; i < text.length(); i++) {
      char c = text.charAt(i);
      if (!(Character.isLetterOrDigit(c) && c < 128) && c != '_' && c != '.' && c != '-') {
        return false;
      }
    }
    return true;
  }

  // The value of a text: an expression gives its value, a text with {$...} parts gives the text
  // with them replaced, any other text is itself.
  public static Object value(String text, Context context) {
    if (text.startsWith("$")) {
      return read(text, context);
    }
    Matcher found = EMBEDDED.matcher(text);
    StringBuilder out = new StringBuilder();
    while (found.find()) {
      found.appendReplacement(
          out, Matcher.quoteReplacement(String.valueOf(read(found.group(1), context))));
    }
    found.appendTail(out);
    return out.toString();
  }

  // The value of a node of a payload: texts are evaluated, maps and lists are walked.
  public static Object resolve(Object node, Context context) {
    if (node instanceof String text) {
      return value(text, context);
    }
    if (node instanceof Map<?, ?> map) {
      Map<String, Object> out = new java.util.LinkedHashMap<>();
      map.forEach((key, value) -> out.put(String.valueOf(key), resolve(value, context)));
      return out;
    }
    if (node instanceof List<?> list) {
      return list.stream().map(item -> resolve(item, context)).toList();
    }
    return node;
  }

  private static Object read(String expression, Context context) {
    if (expression.equals("$statusCode")) {
      return context.statusCode();
    }
    if (expression.startsWith("$inputs.")) {
      return context.input(expression.substring("$inputs.".length()));
    }
    if (expression.startsWith("$steps.")) {
      String rest = expression.substring("$steps.".length());
      int cut = rest.indexOf(".outputs.");
      return context.output(rest.substring(0, cut), rest.substring(cut + ".outputs.".length()));
    }
    String pointer =
        expression.length() > "$response.body".length()
            ? expression.substring("$response.body#".length())
            : "";
    return pointer(context.body(), pointer);
  }

  // The part of a JSON tree a JSON pointer names, or null when there is none.
  static Object pointer(Object tree, String pointer) {
    Object current = tree;
    if (pointer.isEmpty()) {
      return current;
    }
    for (String raw : pointer.substring(1).split("/", -1)) {
      String token = raw.replace("~1", "/").replace("~0", "~");
      if (current instanceof Map<?, ?> map) {
        current = map.get(token);
      } else if (current instanceof List<?> list && token.matches("[0-9]+")) {
        int index = Integer.parseInt(token);
        current = index < list.size() ? list.get(index) : null;
      } else {
        return null;
      }
    }
    return current;
  }

  // Why a condition cannot be run, or null.
  public static String checkCondition(String condition, java.util.Set<String> known) {
    try {
      new Condition(condition, null, known).test();
      return null;
    } catch (IllegalArgumentException e) {
      return e.getMessage();
    }
  }

  public static boolean test(String condition, Context context) {
    try {
      return new Condition(condition, context, null).test();
    } catch (IllegalArgumentException e) {
      return false;
    }
  }

  // The first comparison of a condition that does not hold: what was read, and what it was held to.
  public record Mismatch(String expression, String operator, Object expected, Object actual) {}

  // The comparison that made a condition false, or null when the condition cannot be read.
  public static Mismatch mismatch(String condition, Context context) {
    try {
      Condition parsed = new Condition(condition, context, null);
      parsed.test();
      return parsed.mismatch;
    } catch (IllegalArgumentException e) {
      return null;
    }
  }

  // Parses and, when there is a context, evaluates; without one it only checks the syntax.
  private static final class Condition {
    private final List<String> tokens = new ArrayList<>();
    private final Context context;
    private final java.util.Set<String> known;
    private int at;
    private Mismatch mismatch;

    Condition(String text, Context context, java.util.Set<String> known) {
      this.context = context;
      this.known = known;
      split(text);
    }

    private void split(String text) {
      int i = 0;
      while (i < text.length()) {
        char c = text.charAt(i);
        if (Character.isWhitespace(c)) {
          i++;
        } else if (c == '\'' || c == '"') {
          int end = text.indexOf(c, i + 1);
          if (end < 0) {
            throw new IllegalArgumentException("condition has an unclosed quote: " + text);
          }
          tokens.add(text.substring(i, end + 1));
          i = end + 1;
        } else if (text.startsWith("&&", i)
            || text.startsWith("||", i)
            || text.startsWith("==", i)
            || text.startsWith("!=", i)
            || text.startsWith("<=", i)
            || text.startsWith(">=", i)) {
          tokens.add(text.substring(i, i + 2));
          i += 2;
        } else if (c == '<' || c == '>') {
          tokens.add(String.valueOf(c));
          i++;
        } else {
          int end = i;
          while (end < text.length()
              && !Character.isWhitespace(text.charAt(end))
              && "&|=!<>".indexOf(text.charAt(end)) < 0) {
            end++;
          }
          if (end == i) {
            throw new IllegalArgumentException("condition " + text + " is not supported");
          }
          tokens.add(text.substring(i, end));
          i = end;
        }
      }
      if (tokens.isEmpty()) {
        throw new IllegalArgumentException("condition is empty");
      }
    }

    boolean test() {
      boolean result = or();
      if (at < tokens.size()) {
        throw new IllegalArgumentException("condition has an unexpected " + tokens.get(at));
      }
      return result;
    }

    private boolean or() {
      boolean result = and();
      while (at < tokens.size() && tokens.get(at).equals("||")) {
        at++;
        result |= and();
      }
      return result;
    }

    private boolean and() {
      boolean result = comparison();
      while (at < tokens.size() && tokens.get(at).equals("&&")) {
        at++;
        result &= comparison();
      }
      return result;
    }

    private boolean comparison() {
      String expression = at < tokens.size() ? tokens.get(at) : null;
      Object left = operand();
      if (at < tokens.size() && tokens.get(at).matches("==|!=|<=|>=|<|>")) {
        String op = tokens.get(at++);
        Object right = operand();
        return noted(compare(left, op, right), new Mismatch(expression, op, right, left));
      }
      return noted(Boolean.TRUE.equals(left), new Mismatch(expression, "==", true, left));
    }

    private boolean noted(boolean held, Mismatch failed) {
      if (!held && mismatch == null) {
        mismatch = failed;
      }
      return held;
    }

    private Object operand() {
      if (at >= tokens.size()) {
        throw new IllegalArgumentException("condition ends where a value is expected");
      }
      String token = tokens.get(at++);
      if (token.startsWith("'") || token.startsWith("\"")) {
        return token.substring(1, token.length() - 1);
      }
      if (token.equals("true") || token.equals("false")) {
        return Boolean.valueOf(token);
      }
      if (token.equals("null")) {
        return null;
      }
      if (isNumber(token)) {
        return Double.valueOf(token);
      }
      if (token.startsWith("$")) {
        String problem = known == null ? null : check(token, known);
        if (problem != null) {
          throw new IllegalArgumentException(problem);
        }
        return context == null ? null : value(token, context);
      }
      throw new IllegalArgumentException("value " + token + " is not supported");
    }

    private static boolean isNumber(String token) {
      int start = token.startsWith("-") ? 1 : 0;
      if (token.length() == start || !Character.isDigit(token.charAt(start))) {
        return false;
      }
      for (int i = start; i < token.length(); i++) {
        char c = token.charAt(i);
        if (!Character.isDigit(c) && c != '.') {
          return false;
        }
      }
      return token.indexOf('.') == token.lastIndexOf('.') && !token.endsWith(".");
    }

    private static boolean compare(Object left, String op, Object right) {
      if (op.equals("==")) {
        return same(left, right);
      }
      if (op.equals("!=")) {
        return !same(left, right);
      }
      if (left == null || right == null) {
        return false;
      }
      int order =
          left instanceof Number a && right instanceof Number b
              ? Double.compare(a.doubleValue(), b.doubleValue())
              : String.valueOf(left).compareTo(String.valueOf(right));
      return switch (op) {
        case "<" -> order < 0;
        case "<=" -> order <= 0;
        case ">" -> order > 0;
        default -> order >= 0;
      };
    }

    private static boolean same(Object left, Object right) {
      if (left instanceof Number a && right instanceof Number b) {
        return Double.compare(a.doubleValue(), b.doubleValue()) == 0;
      }
      return Objects.equals(left, right);
    }
  }
}
