import { kindOf, type Capture } from "../lib/feed";

export type Size = { w: number; h: number };

/** How big a capture's card starts out on the canvas, based on what it shows. */
export function cardSize(capture: Capture): Size {
  const kind = kindOf(capture.source);
  if (capture.thumbnail_url && (kind === "video" || kind === "image")) return { w: 220, h: 300 };
  if (capture.thumbnail_url) return { w: 240, h: 250 };
  if (capture.title) return { w: 240, h: 170 };
  return { w: 220, h: 120 };
}

/** Lines cards up left to right from a starting point, with a gap between them. */
export function placeInRow(start: { x: number; y: number }, sizes: Size[], gap = 40) {
  let x = start.x;
  return sizes.map((size) => {
    const spot = { x, y: start.y };
    x += size.w + gap;
    return spot;
  });
}

/** Compares the captures drawn on the canvas with the captures linked to the board. */
export function compareBoard(onCanvas: string[], onBoard: string[]) {
  return {
    missing: onBoard.filter((id) => !onCanvas.includes(id)), // linked, but not drawn yet
    extra: onCanvas.filter((id) => !onBoard.includes(id)), // drawn, but no longer linked (or deleted)
  };
}