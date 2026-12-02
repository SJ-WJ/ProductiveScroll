import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useApp } from "../lib/AppContext";
import { createBoard } from "../lib/boardActions";
import type { Capture } from "../lib/feed";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import { inputClass, labelClass } from "./AuthCard";
import Modal from "./Modal";

type NewBoardModalProps = { captures: Capture[]; onClose: () => void };

export default function NewBoardModal({ captures, onClose }: NewBoardModalProps) {
  const { refresh, notify } = useApp();
  const navigate = useNavigate();
  const [openAfter, setOpenAfter] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const count = captures.length;
  const title = count ? `New board from ${count} ${count === 1 ? "capture" : "captures"}` : "New board";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();

    setBusy(true);
    try {
      const id = await createBoard(name, captures.map((c) => c.id));
      refresh();
      onClose();
      if (openAfter) navigate(`/boards/${id}`);
      else notify({ text: `Created ${name}`, link: { to: `/boards/${id}`, label: "Open board" } });
    } catch {
      setError("Couldn't create the board. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {count > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {captures.slice(0, 3).map((capture) => <PreviewTile key={capture.id} capture={capture} />)}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="board-name" className={labelClass}>Board name</label>
          <input id="board-name" name="name" required autoFocus maxLength={60} placeholder="e.g. Walkable streets" className={inputClass} />
        </div>

        <label className="flex items-center gap-2.5 text-[13px]">
          <input type="checkbox" checked={openAfter} onChange={(e) => setOpenAfter(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
          Open the board when it's created
        </label>

        {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-11 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium hover:bg-zinc-50">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="h-11 rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {busy ? "Creating…" : "Create board"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function PreviewTile({ capture }: { capture: Capture }) {
  if (!capture.thumbnail_url) {
    return (
      <p className="line-clamp-6 h-30 rounded-lg border border-zinc-200 bg-white p-2.5 text-xs">
        {capture.title ?? hostOf(capture.url)}
      </p>
    );
  }
  return (
    <div className="relative h-30 overflow-hidden rounded-lg bg-zinc-200">
      <img src={capture.thumbnail_url} alt="" className="h-full w-full object-cover" />
      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-2xs font-medium">{SOURCE_LABELS[capture.source]}</span>
    </div>
  );
}