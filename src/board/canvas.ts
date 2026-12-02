import { createShapeId, getSnapshot, type Editor, type TLRecord, type VecLike, type TLShapeId, type TLArrowShape, type TLArrowBinding } from "tldraw";
import type { Capture } from "../lib/feed";
import { supabase } from "../lib/supabase";
import type { CaptureShape } from "./CaptureShapeUtil";
import { cardSize, compareBoard, placeInRow } from "./layout";

export const isCaptureShape = (record: TLRecord): record is CaptureShape =>
  record.typeName === "shape" && record.type === "capture";

export const captureShapes = (editor: Editor) => editor.getCurrentPageShapes().filter(isCaptureShape);

/** Puts a capture's card on the canvas, centred on a point. */
export function addCard(editor: Editor, capture: Capture, center: VecLike) {
  const { w, h } = cardSize(capture);
  editor.createShape<CaptureShape>({
    id: createShapeId(),
    type: "capture",
    x: center.x - w / 2,
    y: center.y - h / 2,
    props: { w, h, captureId: capture.id },
  });
}

/**
 * Makes the canvas match the captures linked to the board: cards for captures added from the feed
 * get placed in a row beside everything else, and cards whose capture left the board are removed.
 * Returns true if anything changed.
 */
export function matchBoard(editor: Editor, captureIds: string[], captures: Map<string, Capture>) {
  const shapes = captureShapes(editor);
  const { missing, extra } = compareBoard(shapes.map((s) => s.props.captureId), captureIds);

  editor.deleteShapes(shapes.filter((s) => extra.includes(s.props.captureId)));

  const toDraw = missing.flatMap((id) => captures.get(id) ?? []);
  const bounds = editor.getCurrentPageBounds();
  const start = bounds ? { x: bounds.maxX + 80, y: bounds.minY } : { x: 0, y: 0 };
  const sizes = toDraw.map(cardSize);
  placeInRow(start, sizes).forEach((spot, i) => {
    editor.createShape<CaptureShape>({ id: createShapeId(), type: "capture", ...spot, props: { ...sizes[i], captureId: toDraw[i].id } });
  });

  return extra.length > 0 || toDraw.length > 0;
}

/** Saves the whole canvas (cards, arrows, notes and where they sit) to the board's row. */
export async function saveCanvas(editor: Editor, boardId: string) {
  const { error } = await supabase
    .from("boards")
    .update({ canvas: getSnapshot(editor.store).document, updated_at: new Date().toISOString() })
    .eq("id", boardId);
  return !error;
}

/** Joins two shapes with a dashed line (an arrow without a head), which is how a note is linked. */
export function linkShapes(editor: Editor, fromId: TLShapeId, toId: TLShapeId) {
  const from = editor.getShapePageBounds(fromId);
  const to = editor.getShapePageBounds(toId);
  if (!from || !to) return;

  const arrowId = createShapeId();
  editor.createShape<TLArrowShape>({
    id: arrowId,
    type: "arrow",
    x: from.center.x,
    y: from.center.y,
    props: { dash: "dashed", arrowheadEnd: "none", start: { x: 0, y: 0 }, end: { x: to.center.x - from.center.x, y: to.center.y - from.center.y } },
  });

  // Binding each end to a shape is what makes the line follow the shapes when they move
  const end = (shapeId: TLShapeId, terminal: "start" | "end") => ({
    type: "arrow" as const,
    fromId: arrowId,
    toId: shapeId,
    props: { terminal, normalizedAnchor: { x: 0.5, y: 0.5 }, isExact: false, isPrecise: false, snap: "none" as const },
  });
  editor.createBindings<TLArrowBinding>([end(fromId, "start"), end(toId, "end")]);
}

/** Which captures are on the board right now, straight from the database. */
export async function fetchBoardCaptureIds(boardId: string) {
  const { data } = await supabase.from("board_captures").select("capture_id").eq("board_id", boardId);
  return (data ?? []).map((link) => link.capture_id as string);
}