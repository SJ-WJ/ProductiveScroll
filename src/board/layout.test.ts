import { describe, expect, test } from "vitest";
import type { Capture } from "../lib/feed";
import { cardSize, compareBoard, placeInRow } from "./layout";

const capture = (source: Capture["source"], thumbnail_url: string | null, title: string | null): Capture => ({
  id: "1", url: "https://example.com", source, thumbnail_url, title, author: null, tags: [], created_at: "",
});

describe("cardSize", () => {
  test("pictures of videos and images are tall", () => expect(cardSize(capture("youtube", "x.jpg", "A"))).toEqual({ w: 220, h: 300 }));
  test("articles with a picture", () => expect(cardSize(capture("web", "x.jpg", "A"))).toEqual({ w: 240, h: 250 }));
  test("text-only posts", () => expect(cardSize(capture("x", null, "A post"))).toEqual({ w: 240, h: 170 }));
  test("no preview at all", () => expect(cardSize(capture("web", null, null))).toEqual({ w: 220, h: 120 }));
});

test("placeInRow lines cards up with a gap", () => {
  expect(placeInRow({ x: 100, y: 50 }, [{ w: 200, h: 1 }, { w: 300, h: 1 }, { w: 10, h: 1 }])).toEqual([
    { x: 100, y: 50 },
    { x: 340, y: 50 },
    { x: 680, y: 50 },
  ]);
});

test("compareBoard finds what to draw and what to remove", () => {
  expect(compareBoard(["a", "b"], ["b", "c"])).toEqual({ missing: ["c"], extra: ["a"] });
  expect(compareBoard([], [])).toEqual({ missing: [], extra: [] });
});