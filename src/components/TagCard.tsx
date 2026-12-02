import { useRef, useState } from "react";
import { Link } from "react-router";
import type { TagSummary } from "../lib/tags";
import { timeAgo } from "../lib/timeAgo";
import { useDismiss } from "../lib/useDismiss";
import { MoreIcon } from "./icons";

export type TagAction = "rename" | "merge" | "delete";

type TagCardProps = { summary: TagSummary; onAction: (action: TagAction) => void };

/** One tag on the Tags page (D13). Clicking it shows its captures in the feed. */
export default function TagCard({ summary, onAction }: TagCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismiss(menuRef, menuOpen, () => setMenuOpen(false));

  // Always three tiles: pictures first, then empty ones
  const tiles = [...summary.thumbnails, null, null, null].slice(0, 3);

  function choose(action: TagAction) {
    setMenuOpen(false);
    onAction(action);
  }

  return (
    <div className="relative rounded-tile border border-zinc-200 bg-white p-2.5 transition hover:border-zinc-300 hover:shadow-sm">
      <Link to={`/?tag=${encodeURIComponent(summary.tag)}`} className="flex flex-col gap-2.5">
        <div className="grid grid-cols-3 gap-2">
          {tiles.map((src, i) => (
            <div key={i} className="aspect-4/3 overflow-hidden rounded-lg bg-[#f1f0ec]">
              {src && <img src={src} alt="" className="h-full w-full object-cover" />}
            </div>
          ))}
        </div>
        <div className="px-1 pb-0.5">
          <p className="text-sm font-semibold">{summary.tag}</p>
          <p className="text-xs text-muted">
            {summary.count} {summary.count === 1 ? "capture" : "captures"} · used {timeAgo(summary.lastUsed)}
          </p>
        </div>
      </Link>

      <div ref={menuRef} className="absolute right-2 bottom-3">
        <button type="button" aria-label={`Options for ${summary.tag}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="rounded-md p-1.5 text-muted hover:bg-zinc-100">
          <MoreIcon />
        </button>
        {menuOpen && (
          <div role="menu" className="absolute top-full right-0 z-20 mt-1 flex w-44 flex-col rounded-tile border border-zinc-200 bg-white p-1.5 text-[13px] shadow-lg">
            <button type="button" role="menuitem" onClick={() => choose("rename")} className="rounded-md px-3 py-2 text-left hover:bg-zinc-50">Rename</button>
            <button type="button" role="menuitem" onClick={() => choose("merge")} className="rounded-md px-3 py-2 text-left hover:bg-zinc-50">Merge into…</button>
            <button type="button" role="menuitem" onClick={() => choose("delete")} className="rounded-md px-3 py-2 text-left text-danger hover:bg-red-50">Delete tag</button>
          </div>
        )}
      </div>
    </div>
  );
}