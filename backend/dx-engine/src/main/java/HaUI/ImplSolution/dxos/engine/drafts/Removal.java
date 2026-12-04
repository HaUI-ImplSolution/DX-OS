// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.engine.drafts;

import HaUI.ImplSolution.dxos.model.Model;
import HaUI.ImplSolution.dxos.model.ProcessFamily;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

// Something an earlier version declares and the new file no longer does. entity is null for a
// role or a unit; for ACCESS the name is the role that no longer reaches the entity. losesData is
// true when stored values are removed with it.
public record Removal(Kind kind, String entity, String name, String label, boolean losesData) {

  public enum Kind {
    ENTITY,
    FIELD,
    ROLE,
    UNIT,
    ACCESS,
    PROCESS,
    STATE,
    ACTION,
    DOCUMENT,
    AI_TASK
  }

  // Compares the two files by name, so that what is gone is listed even where the plan has no line
  // for it. A field taken over by renamed_from is not gone.
  public static List<Removal> between(Model before, Model after) {
    List<Removal> removed = new ArrayList<>();
    Set<String> roles = names(after.roles(), Model.Role::name);
    before.roles().stream()
        .filter(role -> !roles.contains(role.name()))
        .forEach(
            role ->
                removed.add(new Removal(Kind.ROLE, null, role.name(), role.description(), false)));
    Set<String> units = names(after.units(), Model.Unit::name);
    before.units().stream()
        .filter(unit -> !units.contains(unit.name()))
        .forEach(
            unit -> removed.add(new Removal(Kind.UNIT, null, unit.name(), unit.label(), false)));
    for (Model.Entity old : before.entities().values()) {
      Model.Entity now = after.entities().get(old.name());
      if (now == null) {
        removed.add(new Removal(Kind.ENTITY, old.name(), old.name(), old.label(), true));
      } else {
        within(old, now, roles, removed);
      }
    }
    return removed;
  }

  private static void within(
      Model.Entity old, Model.Entity now, Set<String> roles, List<Removal> removed) {
    String entity = old.name();
    Set<String> renamed =
        now.fields().values().stream()
            .map(Model.Field::renamedFrom)
            .filter(name -> name != null)
            .collect(Collectors.toSet());
    old.fields().values().stream()
        .filter(field -> !now.fields().containsKey(field.name()) && !renamed.contains(field.name()))
        .forEach(
            field ->
                removed.add(new Removal(Kind.FIELD, entity, field.name(), field.label(), true)));
    // A role that is gone altogether is listed once, as the role.
    old.access().keySet().stream()
        .filter(role -> roles.contains(role) && !now.access().containsKey(role))
        .forEach(role -> removed.add(new Removal(Kind.ACCESS, entity, role, null, false)));
    old.documents().stream()
        .filter(
            document -> now.documents().stream().noneMatch(d -> d.name().equals(document.name())))
        .forEach(
            document ->
                removed.add(
                    new Removal(Kind.DOCUMENT, entity, document.name(), document.label(), false)));
    old.aiTasks().entrySet().stream()
        .filter(task -> !now.aiTasks().containsKey(task.getKey()))
        .forEach(
            task ->
                removed.add(
                    new Removal(
                        Kind.AI_TASK, entity, task.getKey(), task.getValue().label(), false)));
    if (old.process() == null) {
      return;
    }
    if (now.process() == null) {
      removed.add(new Removal(Kind.PROCESS, entity, entity, old.label(), false));
      return;
    }
    ProcessFamily was = old.process().definition();
    ProcessFamily next = now.process().definition();
    Set<String> states = names(next.states(), ProcessFamily.State::name);
    was.states().stream()
        .filter(state -> !states.contains(state.name()))
        .forEach(
            state ->
                removed.add(new Removal(Kind.STATE, entity, state.name(), state.label(), false)));
    Set<String> actions = names(next.actions(), ProcessFamily.Action::name);
    was.actions().stream()
        .filter(action -> !actions.contains(action.name()))
        .forEach(
            action ->
                removed.add(
                    new Removal(Kind.ACTION, entity, action.name(), action.label(), false)));
  }

  private static <T> Set<String> names(List<T> items, Function<T, String> name) {
    return items.stream().map(name).collect(Collectors.toSet());
  }
}
