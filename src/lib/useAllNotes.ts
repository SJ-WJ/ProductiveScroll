import { useEffect, useState } from "react";
import type { TLStoreSnapshot } from "tldraw";
import { notesOnBoard } from "../board/links";
import type { NoteHit } from "./search";
import { supabase } from "./supabase";

/** Every note on every board, read from the saved canvases (for search). */
export function useAllNotes() {
  const [notes, setNotes] = useState<NoteHit[]>([]);

  useEffect(() => {
    supabase
      .from("boards")
      .select("id, name, canvas")
      .then(({ data }) =>
        setNotes((data ?? []).flatMap((board: { id: string; name: string; canvas: TLStoreSnapshot | null }) =>
          notesOnBoard(Object.values(board.canvas?.store ?? {})).map((text) => ({ boardId: board.id, boardName: board.name, text })),
        )),
      );
  }, []);

  return notes;
}