import { useCallback, useEffect, useRef, useState } from "react";
import type { Editor } from "tldraw";
import { saveCanvas } from "./canvas";

export type SaveStatus = "saved" | "saving" | "error";

/** Saves the canvas 0.8s after the last change (saveSoon), or straight away (saveNow). */
export function useCanvasSaving(editor: Editor | null, boardId: string) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const saveNow = useCallback(async () => {
    if (!editor) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    setStatus("saving");
    setStatus((await saveCanvas(editor, boardId)) ? "saved" : "error");
  }, [editor, boardId]);

  const saveSoon = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(saveNow, 800);
  }, [saveNow]);

  // Leaving the page: don't lose a save that was still waiting
  useEffect(() => () => {
    if (timer.current && editor) saveCanvas(editor, boardId);
  }, [editor, boardId]);

  return { status, setStatus, saveSoon, saveNow };
}