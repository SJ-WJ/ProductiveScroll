import { describe, expect, test } from "vitest";
import type { Capture } from "./feed";
import { cleanTag, retag, sortTags, summariseTags } from "./tags";

const capture = (id: string, tags: string[], created_at: string, thumbnail_url: string | null = null): Capture => ({
  id, tags, created_at, thumbnail_url, url: "https://example.com", source: "web", title: id, author: null,
});

const library = [
  capture("1", ["coffee", "urban design"], "2026-11-30T10:00:00Z", "a.jpg"),
  capture("2", ["urban design"], "2026-11-29T10:00:00Z", "b.jpg"),
  capture("3", ["urban design", "architecture"], "2026-11-01T10:00:00Z"),
];

test("summariseTags counts captures, finds the latest and collects up to 3 pictures", () => {
  const urban = summariseTags(library).find((t) => t.tag === "urban design");
  expect(urban).toEqual({ tag: "urban design", count: 3, lastUsed: "2026-11-30T10:00:00Z", thumbnails: ["a.jpg", "b.jpg"] });
});

describe("sortTags", () => {
  const tags = summariseTags(library);
  test("most used first, ties A–Z", () => expect(sortTags(tags, "used").map((t) => t.tag)).toEqual(["urban design", "architecture", "coffee"]));
  test("by name", () => expect(sortTags(tags, "name").map((t) => t.tag)).toEqual(["architecture", "coffee", "urban design"]));
  test("recently used first", () => expect(sortTags(tags, "recent").map((t) => t.tag)).toEqual(["coffee", "urban design", "architecture"]));
});

describe("retag", () => {
  test("renames a tag", () => expect(retag(["coffee", "art"], "coffee", "espresso")).toEqual(["espresso", "art"]));
  test("merging into a tag it already has keeps one copy", () => expect(retag(["coffee", "espresso"], "coffee", "espresso")).toEqual(["espresso"]));
  test("deletes a tag", () => expect(retag(["coffee", "art"], "coffee", null)).toEqual(["art"]));
  test("leaves captures without the tag alone", () => {
    const tags = ["art"];
    expect(retag(tags, "coffee", "espresso")).toBe(tags);
  });
});

test("cleanTag tidies spaces and capitals", () => {
  expect(cleanTag("  Urban   Design ")).toBe("urban design");
});