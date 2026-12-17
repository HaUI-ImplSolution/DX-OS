// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;
import org.junit.jupiter.api.Test;

class ScenarioParserTest {

  private static final String HEAD =
      """
      arazzo: 1.0.1
      info: {title: Flow, version: 1.0.0}
      sourceDescriptions:
        - {name: api, url: ./api.json, type: openapi}
      workflows:
        - workflowId: happy
          x-dxos-role: REQUESTER
          steps:
      """;

  private static String message(String steps) {
    ModelException e = assertThrows(ModelException.class, () -> ScenarioParser.parse(HEAD + steps));
    return e.getMessage();
  }

  @Test
  void aStepKeepsItsCallItsRoleAndWhatItReadsFromEarlierSteps() {
    Scenario scenario =
        ScenarioParser.parse(
            HEAD
                + """
                    - stepId: make
                      operationId: createOrder
                      requestBody: {payload: {title: A}}
                      successCriteria:
                        - condition: $statusCode == 201
                      outputs: {id: $response.body#/data/id}
                    - stepId: look
                      operationId: getOrder
                      x-dxos-role: APPROVER
                      parameters:
                        - {name: id, in: path, value: $steps.make.outputs.id}
                """);

    Scenario.Workflow workflow = scenario.workflows().get(0);
    assertEquals("REQUESTER", workflow.role());
    assertEquals("APPROVER", workflow.steps().get(1).role());
    assertEquals(Map.of("title", "A"), workflow.steps().get(0).payload());
  }

  @Test
  void whatTheRunnerDoesNotSupportIsRefusedWithItsPosition() {
    assertTrue(
        message(
                """
                    - stepId: a
                      operationPath: '{$sourceDescriptions.api.url}#/paths/~1x/get'
                """)
            .contains("operationPath of Arazzo is not supported"));
    assertTrue(
        message(
                """
                    - stepId: a
                      operationId: createOrder
                      onFailure: []
                """)
            .contains("line 11"));
    assertTrue(
        message(
                """
                    - stepId: a
                      operationId: createOrder
                      successCriteria:
                        - {condition: $.data, type: jsonpath}
                """)
            .contains("only simple"));
  }

  @Test
  void aStepCannotReadAStepThatComesAfterIt() {
    assertTrue(
        message(
                """
                    - stepId: a
                      operationId: getOrder
                      parameters:
                        - {name: id, in: path, value: $steps.b.outputs.id}
                    - stepId: b
                      operationId: createOrder
                """)
            .contains("not an earlier step"));
  }

  @Test
  void aConditionIsEvaluatedOverTheAnswer() {
    ScenarioExpr.Context answer =
        new ScenarioExpr.Context() {
          public Object input(String name) {
            return null;
          }

          public Object output(String step, String name) {
            return null;
          }

          public int statusCode() {
            return 200;
          }

          public Object body() {
            return Map.of("data", Map.of("status", "APPROVED"));
          }
        };

    assertTrue(
        ScenarioExpr.test(
            "$statusCode == 200 && $response.body#/data/status == 'APPROVED'", answer));
    assertTrue(!ScenarioExpr.test("$response.body#/data/status == 'REJECTED'", answer));
    assertEquals(
        new ScenarioExpr.Mismatch("$response.body#/data/status", "==", "REJECTED", "APPROVED"),
        ScenarioExpr.mismatch(
            "$statusCode == 200 && $response.body#/data/status == 'REJECTED'", answer));
  }
}
