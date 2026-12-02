import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const library = [
  { id: "1", url: "https://instagram.com/p/abc", source: "instagram", title: "Shelving system study", author: "@designarchive", thumbnail_url: null, tags: ["industrial design"], created_at: new Date().toISOString() },
];

const boards = [{ id: "b1", name: "Dieter Rams archive", updated_at: "2026-11-30T00:00:00Z", board_captures: [{ captures: library[0] }] }];

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

/** Records every change the app sends for captures (PATCH = edit, DELETE = delete). */
async function recordChanges(page: Page) {
  const changes: { method: string; body: unknown }[] = [];
  await page.route("**/rest/v1/captures**", (route) => {
    const method = route.request().method();
    if (method === "GET") return route.fallback();
    changes.push({ method, body: route.request().postDataJSON() });
    return route.fulfill({ status: 204 });
  });
  return changes;
}

test.beforeEach(async ({ page }) => {
  await mockSupabase(page, { captures: library, boards });
});

test("clicking a card opens its details, and Escape closes them", async ({ page }) => {
  await logIn(page);
  await page.getByRole("link", { name: /Shelving system study/ }).click();

  const details = page.getByRole("dialog", { name: "Capture details" });
  await expect(page).toHaveURL("/?open=1");
  await expect(details.getByLabel("Title")).toHaveValue("Shelving system study");
  await expect(details.getByRole("link", { name: "Dieter Rams archive", exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
  await expect(page).toHaveURL("/");
});

test("editing the title and tags saves them", async ({ page }) => {
  const changes = await recordChanges(page);
  await logIn(page);
  await page.goto("/?open=1");

  await page.getByLabel("Title").fill("Vitsoe shelving study");
  await page.getByLabel("Title").press("Enter");
  await expect.poll(() => changes.at(-1)?.body).toEqual({ title: "Vitsoe shelving study" });

  await page.getByRole("button", { name: "+ Add tag" }).click();
  await page.getByLabel("New tag").fill("Shelving");
  await page.getByLabel("New tag").press("Enter");
  await expect.poll(() => changes.at(-1)?.body).toEqual({ tags: ["industrial design", "shelving"] });

  await page.getByRole("button", { name: "Remove tag industrial design" }).click();
  await expect.poll(() => changes.at(-1)?.body).toEqual({ tags: [] });
});

test("deleting asks first, then removes the capture", async ({ page }) => {
  const changes = await recordChanges(page);
  await logIn(page);
  await page.goto("/?open=1");

  await page.getByRole("button", { name: "Delete capture" }).click();
  const confirm = page.getByRole("alertdialog");
  await expect(confirm).toContainText('"Shelving system study" will be removed from your library and from 1 board.');

  await confirm.getByRole("button", { name: "Cancel" }).click();
  expect(changes).toEqual([]);

  await page.getByRole("button", { name: "Delete capture" }).click();
  await confirm.getByRole("button", { name: "Delete capture" }).click();
  await expect(page.getByRole("dialog", { name: "Capture details" })).toBeHidden();
  expect(changes.map((c) => c.method)).toEqual(["DELETE"]);
});

test("an image can be uploaded instead of pasted", async ({ page }) => {
  await page.route("**/storage/v1/object/**", (route) => route.fulfill({ json: { Key: "capture-images/x.png" } }));
  const changes = await recordChanges(page);
  await logIn(page);
  await page.goto("/?open=1");

  await page.getByLabel("Upload image").setInputFiles({ name: "shelf.png", mimeType: "image/png", buffer: Buffer.from("png") });
  await expect(page.getByLabel("Add an image")).toHaveValue(/\/storage\/v1\/object\/public\/capture-images\/.+shelf\.png$/);

  await page.getByRole("button", { name: "Use this image" }).click();
  await expect.poll(() => changes.at(-1)?.body).toMatchObject({ thumbnail_url: expect.stringContaining("capture-images") });
});