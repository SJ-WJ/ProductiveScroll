import { test, expect } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const recoveryLink = "/reset-password#access_token=test-token&refresh_token=test-refresh&expires_in=3600&token_type=bearer&type=recovery";

test.beforeEach(async ({ page }) => {
  await mockSupabase(page);
});

test("forgot password sends a reset email", async ({ page }) => {
  let sentTo = "";
  await page.route("**/auth/v1/recover**", (route) => {
    sentTo = route.request().postDataJSON().email;
    return route.fulfill({ json: {} });
  });

  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password"})).toBeVisible();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();

  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
  expect(sentTo).toBe("tester@example.com");
});

test("the email link lets you set a new password", async ({ page }) => {
  let newPassword = "";
  await page.route("**/auth/v1/user", async (route) => {
    if (route.request().method() !== "PUT") return route.fallback();
    newPassword = route.request().postDataJSON().password;
    return route.fulfill({ json: { id: "00000000-0000-0000-0000-000000000001", email: "tester@example.com" } });
  });

  await page.goto(recoveryLink);
  await page.getByLabel("New password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: "Update password" }).click();

  await expect(page).toHaveURL("/");
  expect(newPassword).toBe(TEST_PASSWORD);
});

test("opening the reset page without a link says it expired", async ({ page }) => {
  await page.goto("/reset-password");
  await expect(page.getByRole("heading", { name: "Link expired" })).toBeVisible();
});