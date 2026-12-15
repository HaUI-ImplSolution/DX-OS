// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from "vitest";
import type { ScenarioReport } from "./api";
import { failedSteps, needsBody, needsId, parseBody } from "./trialModel";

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

describe("the report of a scenario", () => {
  const step = (id: string, ok: boolean, problem: string | null = null) => ({ id, operationId: "op", role: "R", status: ok ? 200 : 403, ok, problem });

  it("lists the failed steps with their workflow and reason, and nothing when all passed", () => {
    const report: ScenarioReport = {
      ok: false,
      workflows: [
        { id: "a", ok: false, steps: [step("one", true), step("two", false, "answered 403")] },
        { id: "b", ok: true, steps: [step("three", true)] },
      ],
    };
    expect(failedSteps(report)).toEqual(["a/two: answered 403"]);
    expect(failedSteps({ ok: true, workflows: [report.workflows[1]] })).toEqual([]);
  });
});
