import { test, expect, type Page } from "@playwright/test";
import { mockSupabase, TEST_PASSWORD } from "./mockSupabase.ts";

const youtubeLink = "https://www.youtube.com/watch?v=Kq3vB7xR0eA";

async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByLabel("Email").fill("tester@example.com");
  await page.getByLabel("Password").fill(TEST_PASSWORD);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL("/");
}

/** Records what the app tries to save, so the test can check it. */
async function recordSaves(page: Page) {
  const saved: Record<string, unknown>[] = [];
  await page.route("**/rest/v1/captures**", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    saved.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, json: { id: "c1" } });
  });
  return saved;
}

test.beforeEach(async ({ page }) => {
  await mockSupabase(page);
});

test("saving a link with a preview and tags", async ({ page }) => {
  await page.route("**/api/preview**", (route) =>
    route.fulfill({ json: { title: "How Copenhagen built its bike network", author: "City Explained", thumbnailUrl: null } }),
  );
  const saved = await recordSaves(page);
  await logIn(page);

  await page.getByRole("button", { name: "Capture", exact: true }).click();
  await page.getByLabel("Link", { exact: true }).fill(youtubeLink);
  await expect(page.getByText("How Copenhagen built its bike network")).toBeVisible();
  await expect(page.getByRole("dialog").getByText("YouTube")).toBeVisible();

  await page.getByLabel("Tags").fill("urban design");
  await page.getByLabel("Tags").press("Enter");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("dialog")).toBeHidden();
  expect(saved[0]).toMatchObject({
    url: youtubeLink,
    source: "youtube",
    title: "How Copenhagen built its bike network",
    author: "City Explained",
    tags: ["urban design"],
  });
});

test("a site without a preview still saves, with your own title", async ({ page }) => {
  await page.route("**/api/preview**", (route) => route.fulfill({ status: 404, json: {} }));
  const saved = await recordSaves(page);
  await logIn(page);

  await page.getByRole("button", { name: "Capture", exact: true }).click();
  await page.getByLabel("Link", { exact: true }).fill("instagram.com/p/C8x2kLmN4pQ/");
  await expect(page.getByText("Preview unavailable")).toBeVisible();

  await page.getByLabel("Title").fill("Shelf joinery detail");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("dialog")).toBeHidden();
  expect(saved[0]).toMatchObject({ url: "https://instagram.com/p/C8x2kLmN4pQ/", source: "instagram", title: "Shelf joinery detail" });
});

test("Save stays disabled until the text is a real link", async ({ page }) => {
  await logIn(page);
  await page.getByRole("button", { name: "Capture", exact: true }).click();
  await page.getByLabel("Link", { exact: true }).fill("not a link");
  await expect(page.getByText("That doesn't look like a link yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save" })).toBeDisabled();
});

test("opening /?capture=<link> starts a capture (used by the browser extension)", async ({ page }) => {
  await page.route("**/api/preview**", (route) => route.fulfill({ status: 404, json: {} }));
  await logIn(page);
  await page.goto(`/?capture=${encodeURIComponent(youtubeLink)}`);
  await expect(page.getByLabel("Link", { exact: true })).toHaveValue(youtubeLink);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("uploading an image from the computer saves it as a capture", async ({ page }) => {
  await page.route("**/storage/v1/object/**", (route) => route.fulfill({ json: { Key: "capture-images/x.png" } }));
  const saved = await recordSaves(page);
  await logIn(page);

  await page.getByRole("button", { name: "Capture", exact: true }).click();
  await page.getByRole("button", { name: "Image", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Capture an image" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save" })).toBeDisabled(); // nothing chosen yet

  await page.getByLabel("Image file").setInputFiles({ name: "whiteboard.png", mimeType: "image/png", buffer: Buffer.from("png") });
  await expect(page.getByText("whiteboard.png")).toBeVisible();
  await page.getByLabel("Title").fill("Whiteboard from Tuesday");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("dialog")).toBeHidden();
  expect(saved[0]).toMatchObject({ source: "upload", title: "Whiteboard from Tuesday", url: expect.stringContaining("/capture-images/") });
  expect(saved[0].thumbnail_url).toBe(saved[0].url); // the picture is the capture
});