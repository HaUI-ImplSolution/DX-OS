// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from "vitest";
import { parseNumber, readNumber, showNumber } from "./NumberViInput";

describe("parseNumber", () => {
  it("reads the numbers the way Vietnamese writes them", () => {
    expect(parseNumber("15.000.000")).toBe(15000000);
    expect(parseNumber("1,5")).toBe(1.5);
    expect(parseNumber("-1.234,56")).toBe(-1234.56);
    expect(parseNumber("15 000 000")).toBe(15000000);
    expect(parseNumber("15000000")).toBe(15000000);
  });

  it("takes a dot as a group separator only before three digits", () => {
    expect(parseNumber("1.500")).toBe(1500);
    expect(parseNumber("1.5")).toBe(1.5);
  });

  it("refuses text that is not one number", () => {
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("1,")).toBeNull();
    expect(parseNumber("12.34.56")).toBeNull();
    expect(parseNumber("")).toBeNull();
  });
});

describe("readNumber", () => {
  it("stores a number, an empty field as no value, and keeps what it cannot read as typed", () => {
    expect(readNumber("15.000.000")).toBe(15000000);
    expect(readNumber("  ")).toBeNull();
    expect(readNumber("abc")).toBe("abc");
  });

  it("does not store a number the browser would round", () => {
    expect(readNumber("99999999999999999999999")).toBe("99999999999999999999999");
    expect(readNumber("9007199254740991")).toBe(9007199254740991);
  });
});

describe("showNumber", () => {
  it("shows a number as digits with the decimal comma, and text as typed", () => {
    expect(showNumber(15000000)).toBe("15000000");
    expect(showNumber(1.5)).toBe("1,5");
    expect(showNumber("abc")).toBe("abc");
    expect(showNumber(null)).toBe("");
  });
});
