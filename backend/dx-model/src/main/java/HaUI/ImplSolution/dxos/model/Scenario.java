// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
package HaUI.ImplSolution.dxos.model;

import java.util.List;
import java.util.Map;

// A test scenario of a model: the subset of an Arazzo 1.0 document that DX-OS runs.
// role is the role that takes a step when the step names none; it comes from x-dxos-role.
public record Scenario(String title, List<Workflow> workflows) {

  public record Workflow(
      String id, String role, List<Step> steps, Map<String, String> outputs, int line) {}

  // parameters are the path and query values, payload the JSON body; both may hold expressions.
  public record Step(
      String id,
      String operationId,
      String role,
      List<Param> parameters,
      Object payload,
      List<String> criteria,
      Map<String, String> outputs,
      int line) {}

  public record Param(String name, String in, Object value) {}
}
