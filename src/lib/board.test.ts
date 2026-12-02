import { describe, expect, test } from "vitest";
import { boardsWith, sortBoards, type Board } from "./board";

const board = (id: string, name: string, updated_at: string, captureIds: string[]): Board => ({
  id, name, updated_at, captures: captureIds.map((c) => ({ id: c, title: null, source: "web", thumbnail_url: null })),
});

const boards = [
  board("a", "Coffee brewing", "2026-11-28T10:00:00Z", ["1"]),
  board("b", "Urban design", "2026-11-30T10:00:00Z", ["1", "2", "3"]),
  board("c", "Architecture", "2026-11-29T10:00:00Z", []),
];
const ids = (list: Board[]) => list.map((b) => b.id);

describe("sortBoards", () => {
  test("recently edited first", () => expect(ids(sortBoards(boards, "edited"))).toEqual(["b", "c", "a"]));
  test("by name", () => expect(ids(sortBoards(boards, "name"))).toEqual(["c", "a", "b"]));
  test("most items first", () => expect(ids(sortBoards(boards, "size"))).toEqual(["b", "a", "c"]));
  test("does not change the original list", () => {
    sortBoards(boards, "name");
    expect(ids(boards)).toEqual(["a", "b", "c"]);
  });
});

test("boardsWith finds every board holding a capture", () => {
  expect(ids(boardsWith(boards, "1"))).toEqual(["a", "b"]);
  expect(boardsWith(boards, "9")).toEqual([]);
});