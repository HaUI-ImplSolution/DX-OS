// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.process;

import HaUI.ImplSolution.dxos.core.api.exception.ActionNotAllowedException;
import HaUI.ImplSolution.dxos.core.api.exception.InvalidStateException;
import HaUI.ImplSolution.dxos.engine.apply.Sql;
import HaUI.ImplSolution.dxos.engine.exception.ModelValidationException;
import HaUI.ImplSolution.dxos.model.Model.Entity;
import HaUI.ImplSolution.dxos.model.ProcessFamily.Action;
import HaUI.ImplSolution.dxos.model.ProcessFamily.Actor;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

// The rules every process obeys, whichever states and actions it declares. A model cannot switch
// them off.
@Component
public class ProcessRules {

  // The SQL of a record that lacks at least one of the columns: empty or blank counts as lacking,
  // as in checkAction, and so does an empty list. alias is the table alias; no columns gives FALSE.
  public static String missingCondition(List<String> columns, String alias) {
    if (columns.isEmpty()) {
      return "FALSE";
    }
    String prefix = alias == null || alias.isEmpty() ? "" : alias + ".";
    return columns.stream()
        .map(
            column ->
                prefix
                    + Sql.ident(column)
                    + " IS NULL OR btrim("
                    + prefix
                    + Sql.ident(column)
                    + "::text) = '' OR ("
                    + prefix
                    + Sql.ident(column)
                    + "::text = '{}' AND pg_typeof("
                    + prefix
                    + Sql.ident(column)
                    + ")::text LIKE '%[]')")
        .collect(Collectors.joining(" OR ", "(", ")"));
  }

  // A value that is missing, blank or an empty list.
  private static boolean lacks(Object value) {
    if (value == null) {
      return true;
    }
    if (value instanceof java.sql.Array array) {
      try {
        Object[] items = (Object[]) array.getArray();
        return items == null || items.length == 0;
      } catch (java.sql.SQLException | ClassCastException e) {
        return value.toString().isBlank();
      }
    }
    if (value instanceof Object[] items) {
      return items.length == 0;
    }
    if (value instanceof java.util.Collection<?> items) {
      return items.isEmpty();
    }
    return value.toString().isBlank();
  }

  // Whether the caller may take the action on the record, judged from the record as it is locked.
  public void checkAction(
      Entity entity,
      Action action,
      Map<String, Object> record,
      String me,
      Set<String> roles,
      String note) {
    boolean creator = me.equals(record.get("created_by"));
    if (action.by() == Actor.OWNER && !creator) {
      throw new ActionNotAllowedException(
          "Only the owner of the record can " + action.name(), "OWNER_ONLY");
    }
    List<String> allowed = entity.process().rolesFor(action);
    if (action.by() == Actor.HANDLER && Collections.disjoint(roles, allowed)) {
      throw new ActionNotAllowedException(
          "Only " + String.join(" or ", allowed) + " can do this", "HANDLER_ONLY");
    }
    String status = (String) record.get("status");
    if (!action.allowedIn(status)) {
      throw new InvalidStateException(
          "The record cannot take this action in state " + status, "WRONG_STATE");
    }
    if (action.by() == Actor.HANDLER) {
      if (!entity.process().allowSelfDecision() && creator) {
        throw new ActionNotAllowedException(
            "The creator of a record cannot handle it", "SELF_DECISION");
      }
      Object assignee = record.get("assignee");
      // Every party of an approval takes the record in turn, whoever it is given to.
      if (action.approvals().isEmpty() && assignee != null && !me.equals(assignee)) {
        throw new ActionNotAllowedException(
            "The record is assigned to someone else", "ASSIGNED_TO_OTHER");
      }
      if (action.when() != null && !action.when().test(record)) {
        throw new InvalidStateException(
            "The record does not meet the condition of this action: " + action.when().text(),
            "CONDITION_NOT_MET");
      }
    }
    if (action.needsNote() && (note == null || note.isBlank())) {
      throw new ModelValidationException("note", "is required");
    }
    for (String field : action.require()) {
      Object value = record.get(field);
      if (lacks(value)) {
        throw new ModelValidationException(field, "is required before " + action.name());
      }
    }
  }
}
