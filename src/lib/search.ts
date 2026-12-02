import type { Board } from "./board";
import type { Capture } from "./feed";
import { hostOf } from "./parseLink";

export type NoteHit = { boardId: string; boardName: string; text: string };

export type SearchResults = {
  captures: Capture[];
  boards: { board: Board; matches: number }[]; // matches = how many of its captures matched
  notes: NoteHit[];
};

const contains = (text: string | null | undefined, query: string) => !!text && text.toLowerCase().includes(query);

/** Searches capture titles, authors, websites and tags; board names; and note text. */
export function search(query: string, captures: Capture[], boards: Board[], notes: NoteHit[]): SearchResults {
  const q = query.trim().toLowerCase();
  if (!q) return { captures: [], boards: [], notes: [] };

  const matching = captures.filter(
    (c) => contains(c.title, q) || contains(c.author, q) || contains(hostOf(c.url), q) || c.tags.some((t) => contains(t, q)),
  );
  const matchingIds = new Set(matching.map((c) => c.id));

  return {
    captures: matching,
    boards: boards
      .map((board) => ({ board, matches: board.captures.filter((c) => matchingIds.has(c.id)).length }))
      .filter(({ board, matches }) => contains(board.name, q) || matches > 0),
    notes: notes.filter((n) => contains(n.text, q)),
  };
}

/** Splits text into pieces, marking the ones that match the search, so they can be highlighted. */
export function highlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return [{ text, match: false }];
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // treat the search as plain text, not a pattern
  return text
    .split(new RegExp(`(${escaped})`, "i"))
    .filter(Boolean)
    .map((piece) => ({ text: piece, match: piece.toLowerCase() === q.toLowerCase() }));
}