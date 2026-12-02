import { useState } from "react";
import type { Capture } from "../lib/feed";
import { hostOf } from "../lib/parseLink";
import { ChevronDownIcon } from "../components/icons";

/** The drag "type" for a capture dragged out of the tray, so the canvas can tell it apart from files. */
export const CAPTURE_DRAG_TYPE = "application/x-productivescroll-capture";

type FeedTrayProps = { captures: Capture[]; onAdd: (capture: Capture) => void };

/** "From your feed": captures not on this board yet. Drag one onto the canvas, or click it. */
export default function FeedTray({ captures, onAdd }: FeedTrayProps) {
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");

  const text = query.trim().toLowerCase();
  const shown = captures.filter((c) =>
    [c.title ?? "", hostOf(c.url), ...c.tags].some((value) => value.toLowerCase().includes(text)),
  );

  // Collapsed: a thin strip that keeps its own space, so it never covers tldraw's panels
  if (!open) {
    return (
      <aside className="flex w-11 shrink-0 flex-col items-center border-l border-zinc-200 bg-white py-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex flex-col items-center gap-3 rounded-md px-1.5 py-2 text-[13px] font-medium text-zinc-600 hover:bg-zinc-100"
        >
          <span className="rotate-90"><ChevronDownIcon /></span>
          <span className="[writing-mode:vertical-rl]">From your feed</span>
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="From your feed" className="flex w-75 shrink-0 flex-col gap-3 border-l border-zinc-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">From your feed</h2>
        <button type="button" aria-label="Hide feed" onClick={() => setOpen(false)} className="-rotate-90 rounded-md p-1 text-muted hover:bg-zinc-100">
          <ChevronDownIcon />
        </button>
      </div>

      <input
        aria-label="Filter by tag or title"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter by tag or title"
        className="h-10 rounded-full border border-zinc-200 bg-[#f7f6f3] px-4 text-[13px] focus:border-indigo-600 focus:outline-none"
      />

      {captures.length === 0 ? (
        <p className="rounded-tile border border-dashed border-zinc-300 p-4 text-center text-xs text-muted">
          Everything in your library is on this board. New saves will show up here, ready to drag in.
        </p>
      ) : (
        <>
          <p className="text-xs text-muted">Drag onto the board</p>
          <div className="grid grid-cols-2 gap-2 overflow-y-auto">
            {shown.map((capture) => (
              <button
                key={capture.id}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData(CAPTURE_DRAG_TYPE, capture.id)}
                onClick={() => onAdd(capture)}
                aria-label={`Add ${capture.title ?? hostOf(capture.url)} to the board`}
                className="h-28 cursor-grab overflow-hidden rounded-lg border border-zinc-200 bg-[#f7f6f3] text-left hover:border-indigo-400 active:cursor-grabbing"
              >
                {capture.thumbnail_url
                  ? <img src={capture.thumbnail_url} alt="" draggable={false} className="h-full w-full object-cover" />
                  : <p className="line-clamp-5 p-2.5 text-xs">{capture.title ?? hostOf(capture.url)}</p>}
              </button>
            ))}
          </div>
        </>
      )}
    </aside>
  );
}