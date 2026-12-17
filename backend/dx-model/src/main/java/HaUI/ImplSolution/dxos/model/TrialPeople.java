// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

// The people a trial run of a model plays. A role alone is the person who holds it in every unit;
// a role whose rows follow their creator or their assignee, or that handles what it may create, has
// a second person (ROLE#2), and a
// role whose rows follow the unit has one person per unit (ROLE@UNIT) when the model has several.
public final class TrialPeople {

  public record Person(String name, String role, Set<String> units) {}

  // A role, or a role with #2 or @unit after it.
  public static final Pattern NAME =
      Pattern.compile("[A-Z][A-Z0-9_]{0,39}(#[0-9]{1,2}|@[A-Za-z0-9_.-]{1,60})?");

  private TrialPeople() {}

  public static List<Person> of(Model model) {
    Set<String> units =
        model.units().stream()
            .map(Model.Unit::name)
            .collect(Collectors.toCollection(LinkedHashSet::new));
    List<Person> people = new ArrayList<>();
    for (Model.Role role : model.roles()) {
      people.add(new Person(role.name(), role.name(), units));
      Set<Scope> scopes =
          model.entities().values().stream()
              .map(entity -> entity.access().get(role.name()))
              .filter(java.util.Objects::nonNull)
              .collect(Collectors.toSet());
      // A handler who may also create the records cannot decide on their own, so another person of
      // the
      // role is needed to see the decision go through.
      boolean decidesOwn =
          model.entities().values().stream()
              .anyMatch(
                  entity ->
                      entity.process() != null
                          && !entity.process().allowSelfDecision()
                          && entity.process().handlers().contains(role.name())
                          && entity.access().get(role.name()) != null
                          && entity.access().get(role.name()).canWrite());
      if (decidesOwn || scopes.contains(Scope.OWN) || scopes.contains(Scope.ASSIGNED)) {
        people.add(new Person(role.name() + "#2", role.name(), units));
      }
      if (scopes.contains(Scope.UNIT) && units.size() > 1) {
        units.forEach(
            unit -> people.add(new Person(role.name() + "@" + unit, role.name(), Set.of(unit))));
      }
    }
    return people;
  }

  public static Optional<Person> find(Model model, String name) {
    return of(model).stream().filter(person -> person.name().equals(name)).findFirst();
  }
}
