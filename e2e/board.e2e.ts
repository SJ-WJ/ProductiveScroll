import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const today = new Date().toISOString();
const captures = [
  { id: "c1", url: "https://youtube.com/watch?v=a", source: "youtube", title: "Bike networks", author: null, thumbnail_url: null, tags: ["urban design"], created_at: today },
  { id: "c2", url: "https://x.com/a/status/1", source: "x", title: "Transit maps", author: null, thumbnail_url: null, tags: ["transit"], created_at: today },
  { id: "c3", url: "https://slowcities.net/post", source: "web", title: "Slow cities", author: null, thumbnail_url: null, tags: [], created_at: today },
];

type Saved = { canvas?: unknown };

/** Pretends to be one board in the database, and records what the page sends for it. */
async function mockBoard(page: Page, board: { captureIds: string[]; canvas?: unknown }) {
  const sent = { links: [] as { method: string; url: string; body: unknown }[], saves: [] as Saved[] };

  await page.route("**/rest/v1/boards?**", (route) => {
    const request = route.request();
    if (request.method() === "PATCH") {
      sent.saves.push(request.postDataJSON());
      return route.fulfill({ status: 204 });
    }
    if (!request.url().includes("id=eq.b1")) return route.fulfill({ json: null }); // any other board: not found
    return route.fulfill({
      json: { id: "b1", name: "Urban design ideas", canvas: board.canvas ?? null, board_captures: board.captureIds.map((capture_id) => ({ capture_id })) },
    });
  });
  await page.route("**/rest/v1/board_captures?**", (route) => {
    sent.links.push({ method: route.request().method(), url: route.request().url(), body: route.request().postDataJSON() });
    return route.fulfill({ status: 201, json: {} });
  });
  return sent;
}

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

const card = (page: Page, title: string) => page.locator(".tl-shape").filter({ hasText: title });
const tray = (page: Page) => page.getByRole("complementary", { name: "From your feed" });

test.beforeEach(async ({ page }) => {
  await mockSupabase(page, { captures });
});

test("a board shows its captures as cards, and the rest in the tray", async ({ page }) => {
  await mockBoard(page, { captureIds: ["c1"] });
  await logIn(page);
  await page.goto("/boards/b1");

  await expect(page.getByRole("heading", { name: "Urban design ideas" })).toBeVisible();
  await expect(card(page, "Bike networks")).toBeVisible();
  await expect(tray(page).getByRole("button", { name: "Add Transit maps to the board" })).toBeVisible();
  await expect(tray(page).getByRole("button", { name: /Bike networks/ })).toBeHidden();

  await tray(page).getByLabel("Filter by tag or title").fill("transit");
  await expect(tray(page).getByRole("button", { name: /Slow cities/ })).toBeHidden();

  await page.getByRole("button", { name: "Hide feed" }).click();
  await expect(tray(page)).toBeHidden();
  await page.getByRole("button", { name: "From your feed" }).click();
  await expect(tray(page)).toBeVisible();
});

test("dragging a capture from the tray onto the canvas adds it to the board", async ({ page }) => {
  const sent = await mockBoard(page, { captureIds: ["c1"] });
  await logIn(page);
  await page.goto("/boards/b1");

  await tray(page).getByRole("button", { name: "Add Transit maps to the board" }).dragTo(page.locator(".tl-canvas"));

  await expect(card(page, "Transit maps")).toBeVisible();
  await expect(tray(page).getByRole("button", { name: /Transit maps/ })).toBeHidden();
  await expect.poll(() => sent.links.map((l) => l.body)).toContainEqual([{ board_id: "b1", capture_id: "c2" }]);
});

test("the layout is saved to the cloud and comes back after a reload", async ({ page }) => {
  const first = await mockBoard(page, { captureIds: ["c1"] });
  await logIn(page);
  await page.goto("/boards/b1");
  await tray(page).getByRole("button", { name: "Add Slow cities to the board" }).click();

  await expect.poll(() => first.saves.length).toBeGreaterThan(0);
  await expect(page.getByRole("status")).toHaveText("Saved");
  const saved = first.saves.at(-1)!.canvas;

  // Open the board again, as if on another computer, with what was saved
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await mockSupabase(page, { captures });
  const second = await mockBoard(page, { captureIds: ["c1", "c3"], canvas: saved });
  await page.reload();

  await expect(card(page, "Bike networks")).toBeVisible();
  await expect(card(page, "Slow cities")).toBeVisible();
  expect(second.links).toEqual([]); // nothing needed fixing
});

test("deleting a card from the canvas takes the capture off the board", async ({ page }) => {
  const sent = await mockBoard(page, { captureIds: ["c1"] });
  await logIn(page);
  await page.goto("/boards/b1");

  // tldraw decides what was clicked itself, so the card ignores pointer events. `force` clicks its spot anyway.
  await card(page, "Bike networks").click({ force: true });
  await page.keyboard.press("Delete");

  await expect(card(page, "Bike networks")).toBeHidden();
  await expect(tray(page).getByRole("button", { name: /Bike networks/ })).toBeVisible();
  await expect.poll(() => sent.links.map((l) => l.method)).toContain("DELETE");
});

test("an unknown board shows a not-found page", async ({ page }) => {
  await mockBoard(page, { captureIds: [] });
  await logIn(page);
  await page.goto("/boards/does-not-exist");
  await expect(page.getByRole("heading", { name: "Board not found" })).toBeVisible();
});

test("double-clicking a card opens the capture's details", async ({ page }) => {
  await mockBoard(page, { captureIds: ["c1"] });
  await logIn(page);
  await page.goto("/boards/b1");

  await card(page, "Bike networks").dblclick({ force: true });
  const details = page.getByRole("dialog", { name: "Capture details" });
  await expect(details.getByLabel("Title")).toHaveValue("Bike networks");
  await expect(details.getByRole("link", { name: "Open original" })).toHaveAttribute("href", "https://youtube.com/watch?v=a");

  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
});

test("a note linked to a capture shows up in that capture's details", async ({ page }) => {
  const sent = await mockBoard(page, { captureIds: ["c1"] });
  await logIn(page);
  await page.goto("/boards/b1");

  // Write a note with tldraw's note tool, then press Escape to stop typing
  await page.getByTestId("tools.note").click();
  await page.locator(".tl-canvas").click({ position: { x: 200, y: 600 } });
  await expect(page.locator(".tl-shape [contenteditable=true]")).toBeFocused(); // wait until it's ready for typing
  await page.keyboard.type("Check Whyte Ave sales");
  await page.keyboard.press("Escape");

  // With the note selected, the note panel replaces the tray
  const panel = page.getByRole("complementary", { name: "Note" });
  await expect(panel.getByRole("heading", { name: "Check Whyte Ave sales" })).toBeVisible();
  await panel.getByRole("button", { name: "+ Link a capture" }).click();
  await panel.getByRole("menuitem", { name: "Bike networks" }).click();
  await expect(panel.getByRole("button", { name: /Bike networks/ })).toBeVisible();

  // The link (an arrow with both ends attached) is saved with the board
  await expect.poll(() => JSON.stringify(sent.saves.at(-1)?.canvas ?? "")).toContain('"typeName":"binding"');
  const saved = sent.saves.at(-1)!.canvas;

  // Back in the feed, the capture's detail panel shows the note
  await mockSupabase(page, {
    captures,
    boards: [{ id: "b1", name: "Urban design ideas", updated_at: today, board_captures: [{ captures: captures[0] }], canvas: saved }],
  });
  await page.goto("/?open=c1");
  const details = page.getByRole("dialog", { name: "Capture details" });
  await expect(details.getByText("Check Whyte Ave sales")).toBeVisible();
  await expect(details.getByRole("link", { name: "on Urban design ideas" })).toBeVisible();
});