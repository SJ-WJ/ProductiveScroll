import { useEffect, useState } from "react";
import type { TLStoreSnapshot } from "tldraw";
import type { Board } from "../lib/board";
import { supabase } from "../lib/supabase";
import { notesForCapture } from "./links";

export type CaptureNote = { boardId: string; boardName: string; text: string };

/** Notes linked to a capture on any of the given boards, read from their saved canvases. */
export function useCaptureNotes(captureId: string, boards: Board[]) {
  const ids = boards.map((b) => b.id).join(",");
  const [notes, setNotes] = useState<CaptureNote[]>([]);

  useEffect(() => {
    if (!ids) return;
    supabase
      .from("boards")
      .select("id, name, canvas")
      .in("id", ids.split(","))
      .then(({ data }) =>
        setNotes((data ?? []).flatMap((board: { id: string; name: string; canvas: TLStoreSnapshot | null }) =>
          notesForCapture(Object.values(board.canvas?.store ?? {}), captureId).map((text) => ({ boardId: board.id, boardName: board.name, text })),
        )),
      );
  }, [captureId, ids]);

  return ids ? notes : []; // not on any board = no notes
}