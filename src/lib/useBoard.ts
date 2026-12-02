import { useEffect, useState } from "react";
import type { TLStoreSnapshot } from "tldraw";
import { supabase } from "./supabase";

export type BoardDetail = { id: string; name: string; canvas: TLStoreSnapshot | null; captureIds: string[] };

/** Loads one board: its name, its saved canvas and which captures are on it. */
export function useBoard(boardId: string) {
  const [board, setBoard] = useState<BoardDetail | null | undefined>(undefined);

  useEffect(() => {
    supabase
      .from("boards")
      .select("id, name, canvas, board_captures(capture_id)")
      .eq("id", boardId)
      .maybeSingle()
      .then(({ data }) =>
        setBoard(data && {
          id: data.id,
          name: data.name,
          canvas: data.canvas,
          captureIds: (data.board_captures ?? []).map((link: { capture_id: string }) => link.capture_id),
        }),
      );
  }, [boardId]);

  return board; // undefined while loading, null if there's no such board
}