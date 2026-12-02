import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const today = new Date().toISOString();
const capture = (id: string, title: string, tags: string[]) => ({
  id, title, tags, url: `https://example.com/${id}`, source: "web", author: null, thumbnail_url: null, created_at: today,
});
const captures = [
  capture("c1", "Bike networks", ["urban design", "transit"]),
  capture("c2", "Winter cities", ["urban design"]),
  capture("c3", "Espresso ratios", ["coffee"]),
  capture("c4", "Untitled find", []),
];

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

/** Records every tag update sent for a capture: which capture, and its new tags. */
async function recordTagUpdates(page: Page) {
  const updates: { id: string; tags: string[] }[] = [];
  await page.route("**/rest/v1/captures?**", (route) => {
    if (route.request().method() !== "PATCH") return route.fallback();
    const id = new URL(route.request().url()).searchParams.get("id")!.replace("eq.", "");
    updates.push({ id, tags: route.request().postDataJSON().tags });
    return route.fulfill({ status: 204 });
  });
  return updates;
}

const byId = (updates: { id: string; tags: string[] }[]) => Object.fromEntries(updates.map((u) => [u.id, u.tags]));

test("the Tags page lists tags with counts and opens one in the feed", async ({ page }) => {
  await mockSupabase(page, { captures });
  await logIn(page);
  await page.goto("/tags");

  await expect(page.locator("main p.font-semibold")).toHaveText(["urban design", "coffee", "transit"]); // most used first
  await expect(page.getByText("2 captures · used")).toBeVisible();
  await expect(page.getByText("1 capture has no tags.")).toBeVisible();

  await page.getByLabel("Sort").selectOption("name");
  await expect(page.locator("main p.font-semibold")).toHaveText(["coffee", "transit", "urban design"]);

  await page.getByRole("link", { name: /coffee/ }).click();
  await expect(page).toHaveURL("/?tag=coffee");
  await expect(page.getByRole("link", { name: /Espresso ratios/ })).toBeVisible();
});

test("renaming a tag updates every capture that has it", async ({ page }) => {
  await mockSupabase(page, { captures });
  const updates = await recordTagUpdates(page);
  await logIn(page);
  await page.goto("/tags");

  await page.getByRole("button", { name: "Options for urban design" }).click();
  await page.getByRole("menuitem", { name: "Rename" }).click();
  await page.getByLabel("New name").fill("Urbanism");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("status")).toContainText('Renamed to "urbanism"');
  expect(byId(updates)).toEqual({ c1: ["urbanism", "transit"], c2: ["urbanism"] });
});

test("merging one tag into another", async ({ page }) => {
  await mockSupabase(page, { captures });
  const updates = await recordTagUpdates(page);
  await logIn(page);
  await page.goto("/tags");

  await page.getByRole("button", { name: "Options for transit" }).click();
  await page.getByRole("menuitem", { name: "Merge into…" }).click();
  await page.getByLabel("Merge into").selectOption("urban design");
  await page.getByRole("button", { name: "Merge" }).click();

  await expect(page.getByRole("status")).toContainText('Merged into "urban design"');
  expect(byId(updates)).toEqual({ c1: ["urban design"] }); // no duplicate "urban design"
});

test("deleting a tag keeps the captures", async ({ page }) => {
  await mockSupabase(page, { captures });
  const updates = await recordTagUpdates(page);
  await logIn(page);
  await page.goto("/tags");

  await page.getByRole("button", { name: "Options for coffee" }).click();
  await page.getByRole("menuitem", { name: "Delete tag" }).click();
  await expect(page.getByRole("dialog")).toContainText("The captures themselves stay in your library.");
  await page.getByRole("button", { name: "Delete tag" }).click();

  expect(byId(updates)).toEqual({ c3: [] });
});

test("with no tags, the Tags page explains them", async ({ page }) => {
  await mockSupabase(page, { captures: [capture("c1", "Bike networks", [])] });
  await logIn(page);
  await page.goto("/tags");
  await expect(page.getByText("No tags yet")).toBeVisible();
});

test("tagging several selected captures at once", async ({ page }) => {
  await mockSupabase(page, { captures });
  const updates = await recordTagUpdates(page);
  await logIn(page);

  await page.getByRole("button", { name: "Select Winter cities" }).click({ force: true });
  await page.getByRole("button", { name: "Select Untitled find" }).click({ force: true });
  await page.getByRole("toolbar").getByRole("button", { name: "Tag" }).click();
  await page.getByLabel("Tag name").fill("Read later");
  await page.getByLabel("Tag name").press("Enter");

  await expect(page.getByRole("status")).toContainText('Tagged 2 captures "read later"');
  expect(byId(updates)).toEqual({ c2: ["urban design", "read later"], c4: ["read later"] });
});