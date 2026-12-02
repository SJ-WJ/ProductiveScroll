import { describe, expect, test } from "vitest";
import type { Board } from "./board";
import type { Capture } from "./feed";
import { highlight, search } from "./search";

const capture = (id: string, title: string, tags: string[] = [], author: string | null = null): Capture => ({
  id, title, tags, author, url: `https://${id}.example.com/post`, source: "web", thumbnail_url: null, created_at: "",
});
const captures = [
  capture("a", "What a 15 minute city looks like"),
  capture("b", "Most transit maps optimize for the network", [], "@wayfinding"),
  capture("c", "Tactical urbanism", ["transit"]),
];
const boards: Board[] = [
  { id: "b1", name: "Urban design ideas", updated_at: "", captures: [{ id: "b", title: null, source: "web", thumbnail_url: null }] },
  { id: "b2", name: "Coffee", updated_at: "", captures: [] },
];
const notes = [{ boardId: "b1", boardName: "Urban design ideas", text: "Light rail stops as public squares" }];

describe("search", () => {
  test("matches titles, tags and authors, ignoring capitals", () => {
    expect(search("TRANSIT", captures, boards, notes).captures.map((c) => c.id)).toEqual(["b", "c"]);
    expect(search("wayfinding", captures, boards, notes).captures.map((c) => c.id)).toEqual(["b"]);
  });
  test("finds boards by name, or because they hold a matching capture", () => {
    expect(search("coffee", captures, boards, notes).boards.map((b) => b.board.id)).toEqual(["b2"]);
    expect(search("transit", captures, boards, notes).boards).toEqual([{ board: boards[0], matches: 1 }]);
  });
  test("finds note text", () => {
    expect(search("public squares", captures, boards, notes).notes).toEqual(notes);
  });
  test("an empty search finds nothing", () => {
    expect(search("   ", captures, boards, notes)).toEqual({ captures: [], boards: [], notes: [] });
  });
});

test("highlight marks every match and treats symbols as plain text", () => {
  expect(highlight("Transit maps for transit riders", "transit")).toEqual([
    { text: "Transit", match: true },
    { text: " maps for ", match: false },
    { text: "transit", match: true },
    { text: " riders", match: false },
  ]);
  expect(highlight("C++ (notes)", "(")).toEqual([
    { text: "C++ ", match: false },
    { text: "(", match: true },
    { text: "notes)", match: false },
  ]);
});