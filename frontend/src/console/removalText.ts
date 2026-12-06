// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import type { Removal } from "./api";
import { t } from "../shell/t";

const REMOVED_KIND: Record<string, string> = {
  ENTITY: t("Loại hồ sơ"),
  FIELD: t("Trường"),
  ROLE: t("Vai"),
  UNIT: t("Đơn vị"),
  ACCESS: t("Quyền truy cập của vai"),
  PROCESS: t("Quy trình"),
  STATE: t("Trạng thái"),
  ACTION: t("Hành động"),
  DOCUMENT: t("Tài liệu in"),
  AI_TASK: t("Nhiệm vụ trợ lý"),
};

// One thing a draft drops, in words.
export function removalText(removal: Removal): string {
  const kind = REMOVED_KIND[removal.kind] ?? removal.kind;
  const name = removal.label && removal.label !== removal.name ? `${removal.label} (${removal.name})` : removal.name;
  if (removal.entity && !["ENTITY", "PROCESS"].includes(removal.kind)) {
    return t("{kind} {name} trên {entity}", { kind, name, entity: removal.entity });
  }
  return `${kind} ${name}`;
}
