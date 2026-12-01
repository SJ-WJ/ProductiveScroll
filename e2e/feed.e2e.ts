import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const today = new Date().toISOString();
const library = [
  { id: "1", url: "https://youtube.com/watch?v=a", source: "youtube", title: "How Copenhagen built its bike network", author: "City Explained", thumbnail_url: null, tags: ["urban design"], created_at: today },
  { id: "2", url: "https://x.com/wayfinding/status/1", source: "x", title: "Most transit maps optimize for the network.", author: "@wayfindingnotes", thumbnail_url: null, tags: ["urban design"], created_at: "2026-01-01T00:00:00Z" },
  { id: "3", url: "https://slowcities.net/post", source: "web", title: null, author: null, thumbnail_url: null, tags: ["coffee"], created_at: "2026-01-01T00:00:00Z" },
];

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

test("the feed shows your captures, newest marked", async ({ page }) => {
  await mockSupabase(page, { captures: library });
  await logIn(page);

  await expect(page.getByRole("link", { name: /How Copenhagen/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Most transit maps/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /slowcities\.net/ })).toContainText("Preview unavailable");
  await expect(page.getByText("1 new this week")).toBeVisible();
});

test("filtering by type and source", async ({ page }) => {
  await mockSupabase(page, { captures: library });
  await logIn(page);

  await page.getByRole("button", { name: "Text", exact: true }).click();
  await expect(page).toHaveURL("/?type=text");
  await expect(page.getByRole("link", { name: /Most transit maps/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /How Copenhagen/ })).toBeHidden();

  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("button", { name: "Source" }).click();
  await page.getByLabel("Articles and links").click();
  await expect(page.getByRole("link", { name: /slowcities\.net/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Most transit maps/ })).toBeHidden();
});

test("a tag filter with no matches explains why and can be cleared", async ({ page }) => {
  await mockSupabase(page, { captures: library });
  await logIn(page);

  await page.getByRole("button", { name: "Video", exact: true }).click();
  await page.getByRole("button", { name: /^coffee/ }).click();
  await expect(page.getByText("No captures match these filters")).toBeVisible();
  await expect(page.getByText("You have 1 capture matching the other filters, but none are tagged coffee.")).toBeVisible();

  await page.getByRole("button", { name: "Clear all filters" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: /How Copenhagen/ })).toBeVisible();
});

test("a new capture appears in the feed right after saving", async ({ page }) => {
  await mockSupabase(page);
  const rows: object[] = [];
  await page.route("**/rest/v1/captures**", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: rows });
    rows.unshift({ ...route.request().postDataJSON(), id: "new", created_at: today });
    return route.fulfill({ status: 201, json: { id: "new" } });
  });
  await page.route("**/api/preview**", (route) => route.fulfill({ status: 404, json: {} }));
  await logIn(page);

  await expect(page.getByText("Your library is empty")).toBeVisible();
  await page.getByRole("button", { name: "Capture a link" }).click();
  await page.getByLabel("Link", { exact: true }).fill("https://slowcities.net/post");
  await page.getByLabel("Title").fill("Slow cities manifesto");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("link", { name: /Slow cities manifesto/ })).toBeVisible();
});