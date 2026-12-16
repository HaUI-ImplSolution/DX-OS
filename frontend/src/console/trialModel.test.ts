// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from "vitest";
import type { FieldFacts, ScenarioReport, ScenarioStep } from "./api";
import { failedSteps, needsBody, needsId, parseBody, payloadOf, stepSentence, suggestedSteps, type TrialContext } from "./trialModel";

describe("the call form of a trial run", () => {
  it("asks for a record id only for the operations that name one", () => {
    for (const id of ["getTicket", "updateTicket", "deleteTicket", "assignTicket", "handlersTicket", "eventsTicket", "actionTicketStart"]) {
      expect(needsId(id)).toBe(true);
    }
    for (const id of ["listTicket", "statsTicket", "createTicket"]) expect(needsId(id)).toBe(false);
  });

  it("asks for a body only for the operations that send one", () => {
    for (const id of ["createTicket", "updateTicket", "assignTicket", "actionTicketStart"]) expect(needsBody(id)).toBe(true);
    for (const id of ["listTicket", "getTicket", "deleteTicket", "eventsTicket"]) expect(needsBody(id)).toBe(false);
  });

  it("reads an empty body as an empty object and refuses text that is not JSON", () => {
    expect(parseBody("")).toEqual({});
    expect(parseBody("  ")).toEqual({});
    expect(parseBody('{"title": "x"}')).toEqual({ title: "x" });
    expect(() => parseBody("{title:")).toThrow();
  });
});

const context = {
  entities: [{ name: "ask", label: "Đề nghị", fields: [], access: { REQUESTER: "own", AGENT: "all" } }],
  processes: [
    {
      entity: "ask",
      initial: "submitted",
      handlers: ["AGENT"],
      states: [
        { name: "approved", label: "Đã duyệt" },
        { name: "rejected", label: "Từ chối" },
      ],
      actions: [{ name: "approve", label: "Duyệt", from: ["submitted"], to: "approved", by: "HANDLER", roles: [] }],
    },
  ],
} as unknown as TrialContext;

const step = (ok: boolean, status: number, mismatch: ScenarioStep["mismatch"] = null): ScenarioStep => ({
  id: "two",
  operationId: "actionAskApprove",
  role: "AGENT",
  status,
  ok,
  problem: ok ? null : "technical",
  mismatch,
});

describe("the report of a scenario", () => {
  it("says which state was expected and which came, and that a role may not", () => {
    const wrong = step(false, 200, { expression: "$response.body#/data/status", operator: "==", expected: "rejected", actual: "approved" });
    expect(stepSentence(wrong, 2, context)).toBe("Bước 2, AGENT bấm Duyệt: mong đợi trạng thái Từ chối, thực tế là Đã duyệt.");
    expect(stepSentence(step(false, 403), 1, context)).toBe("Bước 1, AGENT bấm Duyệt: vai này không được phép.");
  });

  it("lists only the failed steps, numbered within their workflow", () => {
    const report: ScenarioReport = { ok: false, workflows: [{ id: "a", ok: false, steps: [step(true, 200), step(false, 409)] }] };
    expect(failedSteps(report, context)).toEqual(["Bước 2, AGENT bấm Duyệt: bị từ chối (mã 409)."]);
  });
});

describe("the calls a trial suggests", () => {
  it("follows the scenario, leaving out the values a run fills in", () => {
    const scenario = `workflows:
  - steps:
      - operationId: createAsk
        x-dxos-role: REQUESTER
        requestBody: {payload: {title: A, ref: $steps.x.outputs.id}}`;
    expect(suggestedSteps(scenario, context)).toEqual([{ role: "REQUESTER", operationId: "createAsk", values: { title: "A" } }]);
  });

  it("walks the process when there is no scenario", () => {
    expect(suggestedSteps("", context).map((item) => `${item.role} ${item.operationId}`)).toEqual(["REQUESTER createAsk", "AGENT actionAskApprove"]);
  });

  it("sends what was typed in the type of each field and leaves a blank out", () => {
    const fields = [
      { name: "title", type: "text" },
      { name: "amount", type: "number" },
      { name: "note", type: "text" },
    ] as unknown as FieldFacts[];
    expect(payloadOf(fields, { title: "A", amount: "3", note: "" })).toEqual({ title: "A", amount: 3 });
  });
});
