// SPDX-FileCopyrightText: 2026 HaUI-ImplSolution
// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

// A test account made by e2e/api/kc.py (kc.ensure_user): ADMIN, no second factor, the project's test password.
const USER = process.env.E2E_USER ?? "ui_admin";
const PASSWORD = process.env.E2E_PASSWORD ?? "Test1234!";

const PAGES = ["Mô hình", "Bản nháp", "Danh mục dữ liệu", "Tích hợp", "Người dùng", "Dự án"];

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
}

test("an admin signs in, applies a template and sees the model running", async ({ page }) => {
  // The web app sends a visitor without a session straight to the sign-in page of Keycloak.
  await page.goto("/console");
  await page.locator("#username").fill(USER);
  await page.locator("#password").fill(PASSWORD);
  await page.locator("#kc-login").click();

  const menu = (label: string) => page.getByRole("menuitem", { name: label });
  const heading = (name: string) => page.getByRole("heading", { level: 1, name, exact: true });
  for (const label of PAGES) {
    await expect(menu(label)).toBeVisible();
  }
  await shot(page, "01-console");

  // The templates, one of them, the editor with it, then the plan, then the applied model.
  await page.getByRole("button", { name: "Từ mẫu có sẵn" }).click();
  await shot(page, "02-templates");
  await page.getByRole("button", { name: "Dùng mẫu này" }).first().click();

  await expect(page.getByRole("heading", { level: 1, name: /^Soạn và áp dụng/ })).toBeVisible();
  await page.getByRole("button", { name: "Xem kế hoạch" }).click();
  await expect(page.getByText("Áp dụng được ngay, không cần chuyển dữ liệu.")).toBeVisible();
  await shot(page, "03-plan");

  await page.getByRole("button", { name: "Áp dụng", exact: true }).click();
  await expect(heading("Mô hình")).toBeVisible();
  await expect(page.getByText("Phiên bản 1", { exact: true })).toBeVisible();
  await shot(page, "04-model-running");

  for (const label of ["Tích hợp", "Người dùng"]) {
    await menu(label).click();
    await expect(heading(label)).toBeVisible();
  }
  await shot(page, "05-users");
});
