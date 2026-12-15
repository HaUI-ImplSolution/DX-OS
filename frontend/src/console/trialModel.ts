// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import type { ScenarioReport } from "./api";

// An operation that names one record needs its id; a list or a create does not.
export const needsId = (operation: string) => /^(get|update|delete|assign|handlers|events|action)/.test(operation);

// An operation that sends a JSON body.
export const needsBody = (operation: string) => /^(create|update|assign|action)/.test(operation);

// The body of a call as typed; an empty text is an empty object, anything else must be JSON.
export function parseBody(text: string): unknown {
  return JSON.parse(text.trim() === "" ? "{}" : text);
}

// The failed steps of a report as "workflow/step: why", in order.
export function failedSteps(report: ScenarioReport): string[] {
  return report.workflows.flatMap((workflow) =>
    workflow.steps.filter((step) => !step.ok).map((step) => `${workflow.id}/${step.id}: ${step.problem ?? ""}`),
  );
}
