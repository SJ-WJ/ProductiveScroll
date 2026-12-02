import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const today = new Date().toISOString();
const captures = [
  { id: "c1", url: "https://youtube.com/watch?v=a", source: "youtube", title: "Tactical urbanism in 48 hours", author: null, thumbnail_url: null, tags: ["transit"], created_at: today },
  { id: "c2", url: "https://x.com/a/status/1", source: "x", title: "Most transit maps optimize for the network", author: "@wayfinding", thumbnail_url: null, tags: [], created_at: today },
  { id: "c3", url: "https://cafe.example.com", source: "web", title: "Espresso ratios", author: null, thumbnail_url: null, tags: ["coffee"], created_at: today },
];
// A saved canvas with one note, in the shape tldraw stores it
const canvas = {
  store: {
    "shape:n1": { typeName: "shape", id: "shape:n1", type: "note", props: { richText: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Light rail stops as public squares" }] }] } } },
  },
};
const boards = [{ id: "b1", name: "Urban design ideas", updated_at: today, canvas, board_captures: [{ captures: captures[1] }] }];

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

test.beforeEach(async ({ page }) => {
  await mockSupabase(page, { captures, boards });
  await logIn(page);
});

test("search finds captures, boards and notes, and Enter opens the first", async ({ page }) => {
  await page.getByRole("button", { name: /Search captures, boards, notes/ }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByLabel("Search").fill("transit");

  await expect(dialog.getByText("Captures · 2")).toBeVisible();
  await expect(dialog.getByText("Boards · 1")).toBeVisible();
  await expect(dialog.getByText("1 items · 1 match")).toBeVisible();
  await expect(dialog.getByText("tagged transit")).toBeVisible();

  await dialog.getByLabel("Search").press("Enter");
  await expect(page).toHaveURL("/?open=c1");
  await expect(page.getByRole("dialog", { name: "Capture details" })).toBeVisible();
});

test("⌘K opens search, and arrow keys pick a result", async ({ page }) => {
  await page.keyboard.press("ControlOrMeta+k");
  const input = page.getByRole("dialog", { name: "Search" }).getByLabel("Search");
  await input.fill("squares");
  await expect(page.getByText("Note on Urban design ideas")).toBeVisible();

  // "transit" lists two captures, then the board: Down twice lands on the board
  await input.fill("transit");
  await input.press("ArrowDown");
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(page).toHaveURL("/boards/b1");
});

test("no matches suggests your tags", async ({ page }) => {
  await page.getByRole("button", { name: /Search captures, boards, notes/ }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  await dialog.getByLabel("Search").fill("brutalism");

  await expect(dialog.getByText('No matches for "brutalism"')).toBeVisible();
  await dialog.getByRole("button", { name: "coffee" }).click();
  await expect(page).toHaveURL("/?tag=coffee");
});