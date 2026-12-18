// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import HaUI.ImplSolution.dxos.model.Model.Entity;
import java.util.List;
import org.junit.jupiter.api.Test;

class FieldValuesTest {

  private static final String MODEL =
      """
      format: 1
      name: event
      roles:
        - name: STAFF
          staff: true
      entities:
        course:
          fields:
            title: {type: text}
          access: {STAFF: all}
        signup:
          fields:
            course: {type: reference, to: course}
            person: {type: user, default: me}
            day: {type: date, default: today}
            at: {type: datetime, default: now}
            friends: {type: reference, to: course, multiple: true}
          unique: [[course, person]]
          access: {STAFF: all}
      """;

  private static String problems(String yaml) {
    return assertThrows(ModelException.class, () -> ModelParser.parse(yaml)).problems().toString();
  }

  @Test
  void readsDynamicDefaultsKeysAndManyReferences() {
    Entity signup = ModelParser.parse(MODEL).entities().get("signup");
    assertTrue(signup.fields().get("person").dynamicDefault());
    assertTrue(signup.fields().get("day").dynamicDefault());
    assertTrue(signup.fields().get("at").dynamicDefault());
    assertTrue(signup.fields().get("friends").references());
    assertEquals(List.of(List.of("course", "person")), signup.uniques());
  }

  @Test
  void refusesKeysThatCannotHold() {
    assertTrue(
        problems(MODEL.replace("[[course, person]]", "[[course, nobody]]")).contains("nobody"));
    assertTrue(problems(MODEL.replace("[[course, person]]", "[[course]]")).contains("two or more"));
    assertTrue(
        problems(MODEL.replace("[[course, person]]", "[[course, friends]]"))
            .contains("several values"));
  }

  @Test
  void refusesWhatManyReferencesCannotDo() {
    assertTrue(
        problems(MODEL.replace("multiple: true}", "multiple: true, unique: true}"))
            .contains("cannot be unique"));
    assertTrue(
        problems(MODEL.replace("multiple: true}", "multiple: true, default: 1}"))
            .contains("no default"));
  }

  @Test
  void refusesAWordThatDoesNotFitTheType() {
    assertTrue(problems(MODEL.replace("default: me", "default: someone")).contains("me"));
    assertTrue(problems(MODEL.replace("default: now", "default: today")).contains("now"));
  }
}
