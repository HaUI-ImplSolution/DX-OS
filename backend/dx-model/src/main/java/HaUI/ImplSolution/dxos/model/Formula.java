// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.regex.Pattern;

// A number worked out from other fields of the same record: + - * / and parentheses over number
// fields and numbers, round(x, places), and the days between two date fields as ends - starts. A
// record that lacks one of the values the formula reads, or that divides by zero, has no result.
public final class Formula {

  public static final int MAX_LENGTH = 200;

  private static final int MAX_NESTING = 5;
  private static final int SCALE = 6;
  // A quotient keeps its significant digits, so a small one is not lost before it is multiplied
  // back.
  private static final MathContext QUOTIENT = new MathContext(34, RoundingMode.HALF_UP);
  private static final Pattern NAME = Pattern.compile("[a-z][a-z0-9_]*");

  private sealed interface Node permits Num, Ref, Binary, Negate, Round {}

  private record Num(BigDecimal value) implements Node {}

  private record Ref(String field, boolean date) implements Node {}

  private record Binary(char op, Node left, Node right) implements Node {}

  private record Negate(Node inner) implements Node {}

  private record Round(Node inner, int places) implements Node {}

  private final String text;
  private final Node root;
  private final Set<String> fields;

  private Formula(String text, Node root, Set<String> fields) {
    this.text = text;
    this.root = root;
    this.fields = fields;
  }

  public String text() {
    return text;
  }

  // The names of the fields the formula reads.
  public Set<String> fields() {
    return fields;
  }

  // Reads the formula; typeOf gives the type of a field of the entity, or null for none. A problem
  // is an IllegalArgumentException whose message says what to change.
  public static Formula parse(String text, Function<String, FieldType> typeOf) {
    if (text.length() > MAX_LENGTH) {
      throw new IllegalArgumentException("formula is longer than " + MAX_LENGTH + " characters");
    }
    Reader reader = new Reader(tokenize(text), typeOf);
    Node root = reader.sum();
    if (reader.at < reader.tokens.size()) {
      throw new IllegalArgumentException(
          "formula: unexpected '" + reader.tokens.get(reader.at) + "'");
    }
    if (reader.typeOf(root) == Kind.DATE) {
      throw new IllegalArgumentException(
          "formula gives a date; subtract two date fields to get a number of days");
    }
    return new Formula(text.trim().replaceAll("\\s+", " "), root, reader.names);
  }

  // The value for a record, a map from field name to value; null when it has none.
  public BigDecimal evaluate(Map<String, Object> record) {
    try {
      return finish(value(root, record));
    } catch (ArithmeticException | NumberFormatException | DateTimeParseException none) {
      return null;
    }
  }

  private static BigDecimal finish(BigDecimal value) {
    if (value == null) {
      return null;
    }
    BigDecimal rounded =
        value.scale() > SCALE ? value.setScale(SCALE, RoundingMode.HALF_UP) : value;
    if (rounded.signum() == 0) {
      return BigDecimal.ZERO;
    }
    BigDecimal trimmed = rounded.stripTrailingZeros();
    return trimmed.scale() < 0 ? trimmed.setScale(0) : trimmed;
  }

  private static BigDecimal value(Node node, Map<String, Object> record) {
    return switch (node) {
      case Num number -> number.value();
      case Ref ref -> {
        Object held = record.get(ref.field());
        if (held == null || held.toString().isBlank()) {
          yield null;
        }
        yield ref.date() ? null : new BigDecimal(held.toString());
      }
      case Negate negate -> {
        BigDecimal inner = value(negate.inner(), record);
        yield inner == null ? null : inner.negate();
      }
      case Round round -> {
        BigDecimal inner = value(round.inner(), record);
        yield inner == null ? null : inner.setScale(round.places(), RoundingMode.HALF_UP);
      }
      case Binary binary -> binary(binary, record);
    };
  }

  private static BigDecimal binary(Binary node, Map<String, Object> record) {
    if (node.op() == '-' && node.left() instanceof Ref left && left.date()) {
      Ref right = (Ref) node.right();
      Object start = record.get(right.field());
      Object end = record.get(left.field());
      if (start == null || end == null) {
        return null;
      }
      return BigDecimal.valueOf(
          ChronoUnit.DAYS.between(
              LocalDate.parse(start.toString()), LocalDate.parse(end.toString())));
    }
    BigDecimal left = value(node.left(), record);
    BigDecimal right = value(node.right(), record);
    if (left == null || right == null) {
      return null;
    }
    return switch (node.op()) {
      case '+' -> left.add(right);
      case '-' -> left.subtract(right);
      case '*' -> left.multiply(right);
      default -> right.signum() == 0 ? null : left.divide(right, QUOTIENT);
    };
  }

  // Digits with at most one point inside them, such as 12 or 0.1.
  private static boolean isNumber(String token) {
    int point = token.indexOf('.');
    String whole = point < 0 ? token : token.substring(0, point);
    String fraction = point < 0 ? "1" : token.substring(point + 1);
    return !whole.isEmpty()
        && whole.chars().allMatch(c -> c >= '0' && c <= '9')
        && !fraction.isEmpty()
        && fraction.chars().allMatch(c -> c >= '0' && c <= '9');
  }

  private enum Kind {
    NUMBER,
    DATE
  }

  private static List<String> tokenize(String text) {
    List<String> tokens = new ArrayList<>();
    int i = 0;
    while (i < text.length()) {
      char c = text.charAt(i);
      if (Character.isWhitespace(c)) {
        i++;
      } else if ("+-*/(),".indexOf(c) >= 0) {
        tokens.add(String.valueOf(c));
        i++;
      } else if (Character.isLetterOrDigit(c) || c == '_' || c == '.') {
        int start = i;
        while (i < text.length()
            && (Character.isLetterOrDigit(text.charAt(i))
                || text.charAt(i) == '_'
                || text.charAt(i) == '.')) {
          i++;
        }
        tokens.add(text.substring(start, i));
      } else {
        throw new IllegalArgumentException("formula: '" + c + "' is not allowed");
      }
    }
    if (tokens.isEmpty()) {
      throw new IllegalArgumentException("formula is empty");
    }
    return tokens;
  }

  private static final class Reader {
    final List<String> tokens;
    final Function<String, FieldType> typeOf;
    final Set<String> names = new LinkedHashSet<>();
    int at;
    int nesting;

    Reader(List<String> tokens, Function<String, FieldType> typeOf) {
      this.tokens = tokens;
      this.typeOf = typeOf;
    }

    Kind typeOf(Node node) {
      return switch (node) {
        case Ref ref -> ref.date() ? Kind.DATE : Kind.NUMBER;
        default -> Kind.NUMBER;
      };
    }

    private String peek() {
      return at < tokens.size() ? tokens.get(at) : null;
    }

    private void expect(String token) {
      if (!token.equals(peek())) {
        throw new IllegalArgumentException(
            "formula: expected '"
                + token
                + "'"
                + (peek() == null ? " at the end" : " before '" + peek() + "'"));
      }
      at++;
    }

    Node sum() {
      Node left = product();
      while ("+".equals(peek()) || "-".equals(peek())) {
        char op = tokens.get(at++).charAt(0);
        Node right = product();
        if (op == '-' && typeOf(left) == Kind.DATE && typeOf(right) == Kind.DATE) {
          // the days between two dates are a number, so they take part in the rest as one
          left = new Binary(op, left, right);
          continue;
        }
        if (typeOf(left) == Kind.DATE || typeOf(right) == Kind.DATE) {
          throw new IllegalArgumentException(
              "formula: a date field only works in ends - starts, between two date fields");
        }
        left = new Binary(op, left, right);
      }
      return left;
    }

    private Node product() {
      Node left = unary();
      while ("*".equals(peek()) || "/".equals(peek())) {
        char op = tokens.get(at++).charAt(0);
        Node right = unary();
        if (typeOf(left) == Kind.DATE || typeOf(right) == Kind.DATE) {
          throw new IllegalArgumentException(
              "formula: a date field only works in ends - starts, between two date fields");
        }
        left = new Binary(op, left, right);
      }
      return left;
    }

    private Node unary() {
      if ("-".equals(peek())) {
        at++;
        Node inner = unary();
        if (typeOf(inner) == Kind.DATE) {
          throw new IllegalArgumentException("formula: a date field cannot be negated");
        }
        return new Negate(inner);
      }
      return primary();
    }

    private Node primary() {
      String token = peek();
      if (token == null) {
        throw new IllegalArgumentException("formula ends where a value or field is expected");
      }
      if ("(".equals(token)) {
        at++;
        enter();
        Node inner = sum();
        expect(")");
        nesting--;
        return inner;
      }
      if (isNumber(token)) {
        at++;
        return new Num(new BigDecimal(token));
      }
      if ("round".equals(token) && at + 1 < tokens.size() && "(".equals(tokens.get(at + 1))) {
        at += 2;
        enter();
        Node inner = sum();
        if (typeOf(inner) == Kind.DATE) {
          throw new IllegalArgumentException("formula: round needs a number");
        }
        expect(",");
        String places = peek();
        if (places == null || !places.matches("[0-9]")) {
          throw new IllegalArgumentException("formula: round(x, n) takes n from 0 to 9");
        }
        at++;
        expect(")");
        nesting--;
        return new Round(inner, Integer.parseInt(places));
      }
      if (!NAME.matcher(token).matches()) {
        throw new IllegalArgumentException("formula: unexpected '" + token + "'");
      }
      at++;
      FieldType type = typeOf.apply(token);
      if (type != FieldType.NUMBER && type != FieldType.DATE) {
        throw new IllegalArgumentException(
            "formula: '" + token + "' is not a number or date field of this entity");
      }
      names.add(token);
      return new Ref(token, type == FieldType.DATE);
    }

    private void enter() {
      if (++nesting > MAX_NESTING) {
        throw new IllegalArgumentException(
            "formula nests parentheses more than " + MAX_NESTING + " deep");
      }
    }
  }

  @Override
  public boolean equals(Object other) {
    return other instanceof Formula formula && formula.text.equals(text);
  }

  @Override
  public int hashCode() {
    return text.hashCode();
  }

  @Override
  public String toString() {
    return text;
  }
}
