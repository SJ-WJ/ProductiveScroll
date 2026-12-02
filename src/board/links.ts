// A note is "linked" to a capture (or another note) when an arrow joins them on the canvas.
// These functions work on tldraw's plain records, so the same logic serves the live canvas
// and boards saved in the database.

type ShapeRecord = { typeName: "shape"; id: string; type: string; props: Record<string, unknown> };
type BindingRecord = { typeName: "binding"; type: string; fromId: string; toId: string };
type CanvasRecord = ShapeRecord | BindingRecord | { typeName: string };

type RichText = { text?: string; content?: unknown[] };

/** Ids of the shapes joined to `shapeId` by an arrow, in either direction. */
export function linkedIds(bindings: Pick<BindingRecord, "type" | "fromId" | "toId">[], shapeId: string) {
  const ends = new Map<string, string[]>(); // arrow id → the shapes its two ends are attached to
  for (const b of bindings) {
    if (b.type === "arrow") ends.set(b.fromId, [...(ends.get(b.fromId) ?? []), b.toId]);
  }

  const linked = new Set<string>();
  for (const shapes of ends.values()) {
    if (shapes.includes(shapeId)) shapes.filter((id) => id !== shapeId).forEach((id) => linked.add(id));
  }
  return [...linked];
}

/** tldraw stores note text as "rich text" (a tree of paragraphs and words). This flattens it. */
export function plainText(node: RichText | undefined): string {
  if (!node) return "";
  if (node.text !== undefined) return node.text;
  const children = (node.content ?? []) as RichText[];
  // Words inside a paragraph join directly; paragraphs and list items go on separate lines
  const isInline = children.some((child) => child.text !== undefined);
  return children.map(plainText).join(isInline ? "" : "\n");
}

/** The text of every note linked to a capture's cards on one saved board. */
export function notesForCapture(records: CanvasRecord[], captureId: string) {
  const shapes = records.filter((r): r is ShapeRecord => r.typeName === "shape");
  const bindings = records.filter((r): r is BindingRecord => r.typeName === "binding");

  const cards = shapes.filter((s) => s.type === "capture" && s.props.captureId === captureId);
  const noteIds = new Set(cards.flatMap((card) => linkedIds(bindings, card.id)));

  return shapes
    .filter((s) => s.type === "note" && noteIds.has(s.id))
    .map((note) => plainText(note.props.richText as RichText).trim())
    .filter(Boolean);
}

/** The text of every note on one saved board (used by search). */
export function notesOnBoard(records: CanvasRecord[]) {
  return records
    .filter((r): r is ShapeRecord => r.typeName === "shape" && (r as ShapeRecord).type === "note")
    .map((note) => plainText(note.props.richText as RichText).trim())
    .filter(Boolean);
}