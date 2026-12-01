import { useEffect, useState } from "react";
import type { BoardSummary } from "./useBoards";
import { supabase } from "./supabase";

/** The boards a capture has been added to. */
export function useCaptureBoards(captureId: string) {
  const [boards, setBoards] = useState<BoardSummary[]>([]);

  useEffect(() => {
    supabase
      .from("board_captures")
      .select("boards(id, name)")
      .eq("capture_id", captureId)
      .then(({ data }) => setBoards((data ?? []).map((row) => row.boards as unknown as BoardSummary)));
  }, [captureId]);

  return boards;
}