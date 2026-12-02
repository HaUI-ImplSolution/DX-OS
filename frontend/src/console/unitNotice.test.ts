// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from "vitest";
import { unitNotice } from "./unitNotice";

const model = {
  roles: [
    { name: "CLERK", unitScoped: false },
    { name: "SCOUT", unitScoped: true },
  ],
  units: ["NORTH", "SOUTH"],
};

describe("unitNotice", () => {
  it("names the unit-scoped roles held by someone who is in none of the units of the model", () => {
    expect(unitNotice(model, ["CLERK", "SCOUT"], [])).toEqual(["SCOUT"]);
    expect(unitNotice(model, ["SCOUT"], ["OTHER"])).toEqual(["SCOUT"]);
  });

  it("says nothing when the person is in a unit of the model or holds no unit-scoped role", () => {
    expect(unitNotice(model, ["SCOUT"], ["SOUTH"])).toEqual([]);
    expect(unitNotice(model, ["CLERK"], [])).toEqual([]);
    expect(unitNotice(model, [], [])).toEqual([]);
  });
});
