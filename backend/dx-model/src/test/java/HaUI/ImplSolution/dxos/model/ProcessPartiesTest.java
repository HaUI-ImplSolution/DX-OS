// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import HaUI.ImplSolution.dxos.model.ModelException.Problem;
import java.util.List;
import org.junit.jupiter.api.Test;

class ProcessPartiesTest {

  private static final String MODEL =
      """
      format: 1
      name: x
      roles:
        - name: BOSS
          staff: true
        - name: CLERK
          staff: true
        - name: PUBLIC
      entities:
        claim:
          fields:
            title: {type: text}
            manager: {type: user}
            starts: {type: date}
            ends: {type: date, valid_when: "ends >= starts"}
          access: {PUBLIC: own, BOSS: all, CLERK: all}
          process:
            handler: [BOSS, CLERK]
            states:
              todo: {label: New}
              done: {label: Done, terminal: true}
            actions:
              ACTION
      """;

  private static String model(String action) {
    return MODEL.replace("ACTION", action);
  }

  private static ProcessFamily.Action action(String spec) {
    return ModelParser.parse(model("sign: {" + spec + ", from: todo, to: done}"))
        .entities()
        .get("claim")
        .process()
        .definition()
        .action("sign")
        .orElseThrow();
  }

  private static void refused(String spec, String text) {
    List<Problem> found =
        assertThrows(
                ModelException.class,
                () -> ModelParser.parse(model("sign: {" + spec + ", from: todo, to: done}")))
            .problems();
    assertTrue(
        found.stream().anyMatch(p -> p.message().contains(text)),
        "expected '" + text + "' in " + found);
  }

  @Test
  void anActionNamesItsDesignatedPersonOrItsParties() {
    assertEquals("manager", action("by_field: manager").byField());
    assertEquals(
        List.of("BOSS", "field:manager"), action("approvals: [BOSS, 'field:manager']").approvals());
  }

  @Test
  void refusesPartiesThatCannotSign() {
    refused("by_field: title", "by_field must name a field of type user");
    refused("approvals: [BOSS]", "at least two parties");
    refused("approvals: [BOSS, BOSS]", "listed twice");
    refused("approvals: [BOSS, PUBLIC]", "must have access all, read, unit or assigned");
    refused("approvals: [BOSS, 'field:title']", "must name a field of type user");
    refused("by_field: manager, approvals: [BOSS, CLERK]", "do not go together");
  }

  @Test
  void validWhenIsReadAndMustNameFieldsOfTheEntity() {
    assertTrue(
        ModelParser.parse(model("sign: {from: todo, to: done}"))
                .entities()
                .get("claim")
                .fields()
                .get("ends")
                .validWhen()
            != null);
    String broken =
        model("sign: {from: todo, to: done}").replace("ends >= starts", "ends >= ghost");
    assertThrows(ModelException.class, () -> ModelParser.parse(broken));
  }
}
