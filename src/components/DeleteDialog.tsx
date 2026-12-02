import { useEffect, useState } from "react";
import type { Board } from "../lib/board";
import type { Capture } from "../lib/feed";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import { TrashIcon } from "./icons";

type DeleteDialogProps = { captures: Capture[]; boards: Board[]; onCancel: () => void; onConfirm: () => Promise<void> };

const nameOf = (capture: Capture) => capture.title ?? hostOf(capture.url);

/** Asks before deleting one or more captures. `boards` are the boards they'll disappear from. */
export default function DeleteDialog({ captures, boards, onCancel, onConfirm }: DeleteDialogProps) {
  const [busy, setBusy] = useState(false);
  const [first] = captures;
  const count = captures.length;
  const many = count > 1;

  const subject = many ? `${count} captures` : `"${nameOf(first)}"`;
  const fromBoards = boards.length ? ` and from ${boards.length} ${boards.length === 1 ? "board" : "boards"}` : "";
  const details = many
    ? captures.slice(0, 2).map(nameOf).join(", ") + (count > 2 ? ` and ${count - 2} more` : "")
    : SOURCE_LABELS[first.source] + (boards.length ? ` · on ${boards.map((b) => b.name).join(", ")}` : "");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  async function handleConfirm() {
    setBusy(true);
    await onConfirm();
  }

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-zinc-900/30 p-4">
      <div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" className="flex w-full max-w-105 flex-col gap-4 rounded-[20px] bg-white p-6 shadow-2xl">
        <div className="flex gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-danger"><TrashIcon /></span>
          <div className="flex flex-col gap-1.5">
            <h2 id="delete-title" className="text-lg font-semibold">{many ? `Delete ${count} captures?` : "Delete this capture?"}</h2>
            <p className="text-[13px] text-muted">{subject} will be removed from your library{fromBoards}. This can't be undone.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg bg-[#f3f2ee] p-2.5">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-zinc-300">
            {first.thumbnail_url && <img src={first.thumbnail_url} alt="" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold">{many ? `${count} captures` : nameOf(first)}</p>
            <p className="truncate text-xs text-muted">{details}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="h-11 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium hover:bg-zinc-50">
            Cancel
          </button>
          <button type="button" disabled={busy} onClick={handleConfirm} className="h-11 rounded-full bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60">
            {busy ? "Deleting…" : many ? `Delete ${count} captures` : "Delete capture"}
          </button>
        </div>
      </div>
    </div>
  );
}