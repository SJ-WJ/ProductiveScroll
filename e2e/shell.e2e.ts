import { test, expect } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

test.beforeEach(async ({ page }) => {
  await mockSupabase(page, { boards: [{ id: "b1", name: "Urban design ideas" }] });
  await page.goto("/login");
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
});

test("the sidebar lists the user's boards and links to them", async ({ page }) => {
  await page.getByRole("link", { name: "Urban design ideas" }).click();
  await expect(page).toHaveURL("/boards/b1");
});

test("the sidebar moves between Feed, Boards and Tags", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Boards" }).click();
  await expect(page).toHaveURL("/boards");
  await nav.getByRole("link", { name: "Tags" }).click();
  await expect(page).toHaveURL("/tags");
  await nav.getByRole("link", { name: "Feed" }).click();
  await expect(page).toHaveURL("/");
});

test("the account menu shows the email and closes with Escape", async ({ page }) => {
  await page.getByRole("button", { name: "Account" }).click();
  await expect(page.getByRole("menu")).toContainText("tester@example.com");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
});