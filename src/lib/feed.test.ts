import { describe, expect, test } from "vitest";
import { countValues, filterCaptures, isNew, NO_FILTERS, type Capture } from "./feed";

const capture = (id: string, source: Capture["source"], tags: string[] = [], created_at = "2026-11-01T00:00:00Z"): Capture => ({
  id, source, tags, created_at, url: `https://example.com/${id}`, title: id, author: null, thumbnail_url: null,
});

const library = [
  capture("yt", "youtube", ["urban design"]),
  capture("tt", "tiktok", ["coffee"]),
  capture("ig", "instagram", ["urban design", "coffee"]),
  capture("blog", "web"),
];

const ids = (captures: Capture[]) => captures.map((c) => c.id);

describe("filterCaptures", () => {
  test("no filters shows everything", () => {
    expect(ids(filterCaptures(library, NO_FILTERS))).toEqual(["yt", "tt", "ig", "blog"]);
  });

  test("filters by type", () => {
    expect(ids(filterCaptures(library, { ...NO_FILTERS, kind: "video" }))).toEqual(["yt", "tt"]);
    expect(ids(filterCaptures(library, { ...NO_FILTERS, kind: "article" }))).toEqual(["blog"]);
  });

  test("filters by one or more sources", () => {
    expect(ids(filterCaptures(library, { ...NO_FILTERS, sources: ["instagram", "web"] }))).toEqual(["ig", "blog"]);
  });

  test("combines filters", () => {
    expect(ids(filterCaptures(library, { sources: [], kind: "video", tag: "coffee" }))).toEqual(["tt"]);
    expect(filterCaptures(library, { sources: ["youtube"], kind: null, tag: "coffee" })).toEqual([]);
  });
});

test("countValues sorts by count, then name", () => {
  expect(countValues(["coffee", "urban design", "coffee", "art"])).toEqual([["coffee", 2], ["art", 1], ["urban design", 1]]);
});

test("isNew is true only for the last 7 days", () => {
  const now = new Date("2026-11-30T00:00:00Z").getTime();
  expect(isNew(capture("a", "web", [], "2026-11-25T00:00:00Z"), now)).toBe(true);
  expect(isNew(capture("b", "web", [], "2026-11-20T00:00:00Z"), now)).toBe(false);
});

test("your own uploads count as images", () => {
  expect(ids(filterCaptures([...library, capture("photo", "upload")], { ...NO_FILTERS, kind: "image" }))).toEqual(["ig", "photo"]);
});