import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const today = new Date().toISOString();
const captures = [
  { id: "c1", url: "https://youtube.com/watch?v=a", source: "youtube", title: "Bike networks", author: null, thumbnail_url: null, tags: [], created_at: today },
  { id: "c2", url: "https://x.com/a/status/1", source: "x", title: "Transit maps", author: null, thumbnail_url: null, tags: [], created_at: today },
];
const boards = [
  { id: "b1", name: "Urban design ideas", updated_at: "2026-11-29T00:00:00Z", board_captures: [{ captures: captures[0] }, { captures: captures[1] }] },
  { id: "b2", name: "Coffee brewing", updated_at: "2026-11-30T00:00:00Z", board_captures: [] },
];

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

/** Records changes sent to a table (anything but GET) and answers with `reply`. */
async function record(page: Page, table: string, reply: object = {}) {
  const sent: { method: string; url: string; body: unknown }[] = [];
  await page.route(`**/rest/v1/${table}?**`, (route) => {
    const request = route.request();
    if (request.method() === "GET") return route.fallback();
    sent.push({ method: request.method(), url: request.url(), body: request.postDataJSON() });
    return route.fulfill({ status: 201, json: reply });
  });
  return sent;
}

test("the Boards page lists boards and sorts them", async ({ page }) => {
  await mockSupabase(page, { captures, boards });
  await logIn(page);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Boards", exact: true }).click();

  const names = page.locator("main a p.font-semibold");
  await expect(names).toHaveText(["Coffee brewing", "Urban design ideas"]); // recently edited first
  await expect(page.getByText("2 items · edited")).toBeVisible();
  await expect(page.getByText("Empty board")).toBeVisible();

  await page.getByLabel("Sort").selectOption("size");
  await expect(names).toHaveText(["Urban design ideas", "Coffee brewing"]);
});

test("with no boards, the Boards page explains what they are", async ({ page }) => {
  await mockSupabase(page, { captures });
  await logIn(page);
  await page.goto("/boards");
  await expect(page.getByText("No boards yet")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to your library" })).toBeVisible();
});

test("+ New board creates a board and opens it", async ({ page }) => {
  await mockSupabase(page, { captures, boards });
  const created = await record(page, "boards", { id: "b-new" });
  await logIn(page);

  await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "New board" }).click();
  await page.getByLabel("Board name").fill("Walkable streets");
  await page.getByRole("button", { name: "Create board" }).click();

  await expect(page).toHaveURL("/boards/b-new");
  expect(created[0].body).toEqual({ name: "Walkable streets" });
});

test("adding a capture to a board from its card", async ({ page }) => {
  await mockSupabase(page, { captures, boards });
  const links = await record(page, "board_captures");
  await logIn(page);

  const card = page.locator(".group", { has: page.getByRole("link", { name: /Transit maps/ }) });
  await card.hover();
  await card.getByRole("button", { name: "Add to board" }).click();
  await page.getByRole("dialog", { name: "Add to board" }).getByText("Coffee brewing").click();

  await expect(page.getByRole("status")).toContainText("Added to Coffee brewing");
  expect(links[0].body).toEqual([{ board_id: "b2", capture_id: "c2" }]);
});

test("selecting cards, then making a board from them", async ({ page }) => {
  await mockSupabase(page, { captures, boards });
  await record(page, "boards", { id: "b-new" });
  const links = await record(page, "board_captures");
  await logIn(page);

  await page.getByRole("button", { name: "Select Bike networks" }).click({ force: true });
  await page.getByRole("button", { name: "Select Transit maps" }).click({ force: true });
  const bar = page.getByRole("toolbar", { name: "Selected captures" });
  await expect(bar).toContainText("2selected");

  await bar.getByRole("button", { name: "New board from selection" }).click();
  await expect(page.getByRole("heading", { name: "New board from 2 captures" })).toBeVisible();
  await page.getByLabel("Board name").fill("Getting around");
  await page.getByLabel("Open the board when it's created").uncheck();
  await page.getByRole("button", { name: "Create board" }).click();

  await expect(page.getByRole("status")).toContainText("Created Getting around");
  expect(links[0].body).toEqual([
    { board_id: "b-new", capture_id: "c1" },
    { board_id: "b-new", capture_id: "c2" },
  ]);
});

test("deleting several selected captures at once", async ({ page }) => {
  await mockSupabase(page, { captures, boards });
  const deleted = await record(page, "captures");
  await logIn(page);

  await page.getByRole("button", { name: "Select Bike networks" }).click({ force: true });
  await page.getByRole("button", { name: "Select Transit maps" }).click({ force: true });
  await page.getByRole("toolbar").getByRole("button", { name: "Delete" }).click();

  const confirm = page.getByRole("alertdialog");
  await expect(confirm).toContainText("2 captures will be removed from your library and from 1 board.");
  await confirm.getByRole("button", { name: "Delete 2 captures" }).click();

  await expect(page.getByRole("toolbar")).toBeHidden();
  expect(deleted[0].method).toBe("DELETE");
  expect(decodeURIComponent(deleted[0].url)).toContain("id=in.(c1,c2)");
});