// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it, vi } from "vitest";
import { inMenu, prepareWrite } from "./lines";
import type { EntityMeta, ModelMeta } from "./types";

// The request layer and the translator read the browser address when they load; prepareWrite uses neither.
vi.mock("../shell/api", () => ({ ApiError: class extends Error {}, json: () => ({}), queryString: () => "", request: () => undefined }));
vi.mock("./api", () => ({ MAX_UPLOAD_BYTES: 1 }));
vi.mock("../shell/t", () => ({ t: (text: string) => text }));

const field = (name: string, type: string, reference: string | null = null) => ({ name, type, reference });
const parent = { name: "request", fields: [field("title", "text")] } as unknown as EntityMeta;
const line = {
  name: "item",
  ownerVia: "request",
  fields: [field("request", "reference", "request"), field("name", "text"), field("note", "text"), field("photo", "file")],
} as unknown as EntityMeta;

describe("prepareWrite", () => {
  it("names the lines added, changed and removed, and the files of the new ones", () => {
    const before = {
      item: [
        { id: 1, version: 0, request: 9, name: "kept", note: null },
        { id: 2, version: 3, request: 9, name: "old", note: null },
        { id: 3, version: 0, request: 9, name: "gone", note: null },
      ],
    };
    const photo = new File(["x"], "p.png");
    const written = prepareWrite(
      parent,
      [line],
      { title: "t", _lines_item: [before.item[0], { ...before.item[1], name: "new" }, { name: "added", note: "", photo: { rawFile: photo } }] },
      before,
    );

    expect(written._write).toEqual({
      lines: { item: { create: [{ name: "added" }], update: [{ id: 2, version: 3, name: "new", note: null }], delete: [3] } },
      files: [["item.0.photo", photo]],
      rows: { item: { create: [2], update: [1] } },
    });
  });

  it("leaves a list that was not read alone", () => {
    expect(prepareWrite(parent, [line], { title: "t" }, {})._write).toEqual({ lines: {}, files: [], rows: {} });
  });
});

describe("inMenu", () => {
  it("leaves out only a child without a process whose parent the caller reaches", () => {
    const model = { entities: [parent, line] } as ModelMeta;
    expect(inMenu(model, parent)).toBe(true);
    expect(inMenu(model, line)).toBe(false);
    expect(inMenu(model, { ...line, hasProcess: true })).toBe(true);
    expect(inMenu({ entities: [line] } as ModelMeta, line)).toBe(true);
  });
});
