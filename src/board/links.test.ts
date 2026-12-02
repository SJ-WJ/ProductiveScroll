import { describe, expect, test } from "vitest";
import { linkedIds, notesForCapture, notesOnBoard, plainText } from "./links";

const text = (...paragraphs: string[]) => ({
  type: "doc",
  content: paragraphs.map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] })),
});

// An arrow is two bindings: one for each end
const arrow = (id: string, from: string, to: string) => [
  { typeName: "binding", type: "arrow", fromId: id, toId: from },
  { typeName: "binding", type: "arrow", fromId: id, toId: to },
];

const records = [
  { typeName: "shape", id: "card1", type: "capture", props: { captureId: "c1" } },
  { typeName: "shape", id: "card2", type: "capture", props: { captureId: "c2" } },
  { typeName: "shape", id: "note1", type: "note", props: { richText: text("Check Whyte Ave", "before and after") } },
  { typeName: "shape", id: "note2", type: "note", props: { richText: text("Winter version?") } },
  { typeName: "shape", id: "arrow1", type: "arrow", props: {} },
  ...arrow("arrow1", "note1", "card1"),
  ...arrow("arrow2", "card2", "note2"),
  ...arrow("arrow3", "card1", "card2"),
];
const bindings = records.filter((r) => r.typeName === "binding") as { type: string; fromId: string; toId: string }[];

describe("linkedIds", () => {
  test("finds shapes joined by an arrow, whichever way it points", () => {
    expect(linkedIds(bindings, "card1")).toEqual(["note1", "card2"]);
    expect(linkedIds(bindings, "note2")).toEqual(["card2"]);
  });
  test("an arrow attached at only one end links nothing", () => {
    expect(linkedIds([{ type: "arrow", fromId: "a", toId: "note1" }], "note1")).toEqual([]);
  });
});

test("plainText puts paragraphs on separate lines", () => {
  expect(plainText(text("Line one", "Line two"))).toBe("Line one\nLine two");
  expect(plainText(undefined)).toBe("");
});

test("notesForCapture returns only notes linked to that capture's cards", () => {
  expect(notesForCapture(records, "c1")).toEqual(["Check Whyte Ave\nbefore and after"]);
  expect(notesForCapture(records, "c2")).toEqual(["Winter version?"]);
  expect(notesForCapture(records, "c9")).toEqual([]);
});

test("notesOnBoard returns every note's text", () => {
  expect(notesOnBoard(records)).toEqual(["Check Whyte Ave\nbefore and after", "Winter version?"]);
});