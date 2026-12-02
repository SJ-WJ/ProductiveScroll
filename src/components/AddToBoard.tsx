import { useRef, useState } from "react";
import type { Board } from "../lib/board";
import { addToBoard, removeFromBoard } from "../lib/boardActions";
import { useApp } from "../lib/AppContext";
import type { Capture } from "../lib/feed";
import { hostOf } from "../lib/parseLink";
import { useDismiss } from "../lib/useDismiss";
import { PlusIcon } from "./icons";

// Where the button sits decides how it looks and which way the menu opens
const VARIANTS = {
  card: {
    button: "h-8 rounded-full bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow hover:bg-indigo-700",
    menu: "top-full right-0 mt-2",
  },
  dashed: {
    button: "h-9 rounded-full border border-dashed border-zinc-300 px-3.5 text-[13px] text-muted hover:bg-zinc-50",
    menu: "top-full left-0 mt-2",
  },
  bar: {
    button: "rounded-full px-3 py-1.5 text-[13px] hover:bg-white/10",
    menu: "bottom-full left-1/2 mb-4 -translate-x-1/2",
  },
};

type AddToBoardProps = { captures: Capture[]; variant: keyof typeof VARIANTS };

/** "Add to board" button with a menu of boards to tick or untick. */
export default function AddToBoard({ captures, variant }: AddToBoardProps) {
  const { boards, refresh, notify, openNewBoard } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  const ids = captures.map((c) => c.id);
  const first = captures[0];
  const hasAll = (board: Board) => ids.every((id) => board.captures.some((c) => c.id === id));
  const shown = (boards ?? []).filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()));

  async function toggle(board: Board) {
    const removing = hasAll(board);
    try {
      if (removing) await removeFromBoard(board.id, ids);
      else await addToBoard(board.id, ids);
      refresh();
      notify(removing
        ? { text: `Removed from ${board.name}` }
        : { text: `Added to ${board.name}`, link: { to: `/boards/${board.id}`, label: "Open board" } });
    } catch {
      notify({ text: "Couldn't update the board. Please try again." });
    }
  }

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={VARIANTS[variant].button}>
        {variant === "dashed" ? "+ Add to board" : "Add to board"}
      </button>

      {open && (
        <div role="dialog" aria-label="Add to board" className={`absolute z-30 flex w-72 flex-col gap-1 rounded-tile border border-zinc-200 bg-white p-2 text-zinc-900 shadow-xl ${VARIANTS[variant].menu}`}>
          <div className="flex items-center gap-2.5 p-1.5">
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-md bg-zinc-300">
              {first.thumbnail_url && <img src={first.thumbnail_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold">Add to board</p>
              <p className="truncate text-xs text-muted">
                {captures.length === 1 ? first.title ?? hostOf(first.url) : `${captures.length} captures`}
              </p>
            </div>
          </div>

          <input
            autoFocus
            aria-label="Find a board"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a board"
            className="mx-1 mb-1 h-9 rounded-full bg-[#f3f2ee] px-3.5 text-[13px] focus:outline-none"
          />

          <div className="flex max-h-56 flex-col overflow-y-auto">
            {shown.length === 0 && <p className="px-3 py-2 text-[13px] text-muted">{boards?.length ? "No boards match" : "No boards yet"}</p>}
            {shown.map((board) => (
              <label key={board.id} className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[13px] ${hasAll(board) ? "bg-[#eeeffe]" : "hover:bg-zinc-50"}`}>
                <input type="checkbox" checked={hasAll(board)} onChange={() => toggle(board)} className="h-4 w-4 accent-indigo-600" />
                <span className="flex-1 truncate">{board.name}</span>
                <span className="text-muted">{board.captures.length}</span>
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={() => { setOpen(false); openNewBoard(captures); }}
            className="flex items-center gap-2 border-t border-zinc-100 px-3 pt-3 pb-1.5 text-[13px] font-medium text-indigo-600 hover:text-indigo-800"
          >
            <PlusIcon /> New board
          </button>
        </div>
      )}
    </div>
  );
}