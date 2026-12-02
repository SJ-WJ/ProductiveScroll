import type { Source } from "./parseLink";

export type BoardCapture = { id: string; title: string | null; source: Source; thumbnail_url: string | null };
export type Board = { id: string; name: string; updated_at: string; captures: BoardCapture[] };

export type BoardSort = "edited" | "name" | "size";

export const BOARD_SORTS: Record<BoardSort, string> = { edited: "Recently edited", name: "Name", size: "Most items" };

export function sortBoards(boards: Board[], sort: BoardSort) {
  return [...boards].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "size") return b.captures.length - a.captures.length;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
}

/** The boards that contain a capture. */
export const boardsWith = (boards: Board[], captureId: string) => boards.filter((b) => b.captures.some((c) => c.id === captureId));