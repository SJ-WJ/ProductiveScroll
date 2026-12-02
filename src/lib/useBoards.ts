import { useEffect, useState } from "react";
import type { Board, BoardCapture } from "./board";
import { supabase } from "./supabase";

// Supabase returns each link with its capture nested inside.
// (Without generated database types it guesses `captures` is a list, so the result is cast below.)
type BoardRow = Omit<Board, "captures"> & { board_captures?: { captures: BoardCapture | null }[] };

/** Loads the user's boards with the captures on each. Changing refreshKey loads them again. */
export function useBoards(refreshKey: number) {
  const [boards, setBoards] = useState<Board[] | null>(null);

  useEffect(() => {
    supabase
      .from("boards")
      .select("id, name, updated_at, board_captures(captures(id, title, source, thumbnail_url))")
      .order("updated_at", { ascending: false })
      .then(({ data }) => setBoards(((data ?? []) as unknown as BoardRow[]).map(toBoard)));
  }, [refreshKey]);

  return boards; // null while loading
}

function toBoard({ board_captures = [], ...board }: BoardRow): Board {
  return { ...board, captures: board_captures.flatMap((link) => (link.captures ? [link.captures] : [])) };
}