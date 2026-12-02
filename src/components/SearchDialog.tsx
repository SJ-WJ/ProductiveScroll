import { useState, type KeyboardEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { useApp } from "../lib/AppContext";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import { highlight, search } from "../lib/search";
import { sortTags, summariseTags } from "../lib/tags";
import { useAllNotes } from "../lib/useAllNotes";
import { useCaptures } from "../lib/useCaptures";
import { NoResultsIcon, SearchIcon } from "./icons";

type Row = { key: string; to: string; thumb: ReactNode; title: string; detail: string };

/** The search pop-up (D17, D18). Opened from the top bar or with ⌘K / Ctrl+K. */
export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const { boards, refreshKey, openCapture } = useApp();
  const captures = useCaptures(refreshKey);
  const notes = useAllNotes();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0); // which row the arrow keys are on

  const results = search(query, captures ?? [], boards ?? [], notes);
  const box = "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md";

  // Each group becomes rows; one flat list makes arrow-key movement simple
  const groups: { label: string; count: number; rows: Row[] }[] = [
    {
      label: "Captures",
      count: results.captures.length,
      rows: results.captures.slice(0, 5).map((c) => ({
        key: `c-${c.id}`,
        to: `/?open=${c.id}`,
        thumb: c.thumbnail_url
          ? <span className={box}><img src={c.thumbnail_url} alt="" className="h-full w-full object-cover" /></span>
          : <span className={`${box} border border-zinc-200 text-xs font-semibold`}>{SOURCE_LABELS[c.source][0]}</span>,
        title: c.title ?? hostOf(c.url),
        detail: [c.author ?? hostOf(c.url), ...c.tags.filter((t) => t.includes(query.trim().toLowerCase())).map((t) => `tagged ${t}`)].join(" · "),
      })),
    },
    {
      label: "Boards",
      count: results.boards.length,
      rows: results.boards.slice(0, 3).map(({ board, matches }) => ({
        key: `b-${board.id}`,
        to: `/boards/${board.id}`,
        thumb: <span className={`${box} bg-[#f1f0ec]`} />,
        title: board.name,
        detail: `${board.captures.length} items${matches ? ` · ${matches} match` : ""}`,
      })),
    },
    {
      label: "Notes",
      count: results.notes.length,
      rows: results.notes.slice(0, 3).map((note, i) => ({
        key: `n-${i}`,
        to: `/boards/${note.boardId}`,
        thumb: <span className={`${box} bg-[#fde68a]`} />,
        title: note.text.split("\n")[0],
        detail: `Note on ${note.boardName}`,
      })),
    },
  ].filter((g) => g.rows.length > 0);
  const rows = groups.flatMap((g) => g.rows);

  function go(to: string) {
    onClose();
    navigate(to);
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && rows[active]) go(rows[active].to);
  }

  const topTags = sortTags(summariseTags(captures ?? []), "used").slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/30 p-4 pt-[8vh]" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Search" onMouseDown={(e) => e.stopPropagation()} className="flex w-full max-w-150 flex-col overflow-hidden rounded-[20px] bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 text-muted">
          <SearchIcon />
          <input
            autoFocus
            aria-label="Search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={handleKey}
            placeholder="Search captures, boards, notes"
            className="flex-1 bg-transparent text-[15px] text-zinc-900 focus:outline-none"
          />
          <kbd className="rounded-md border border-zinc-200 px-1.5 py-0.5 text-2xs">Esc</kbd>
        </div>

        {query.trim() && rows.length === 0 ? (
          <>
            <div className="flex flex-col items-center gap-2 px-8 py-10 text-center">
              <span className="text-muted"><NoResultsIcon /></span>
              <p className="font-semibold">No matches for "{query.trim()}"</p>
              <p className="text-[13px] text-muted">Search looks through capture titles, tags, board names and notes. Try a broader word, or check the spelling.</p>
            </div>
            {topTags.length > 0 && (
              <div className="flex flex-col gap-2 px-5 pb-5">
                <p className="text-xs font-medium text-muted">Try one of your tags</p>
                <div className="flex flex-wrap gap-2">
                  {topTags.map(({ tag }) => (
                    <button key={tag} type="button" onClick={() => go(`/?tag=${encodeURIComponent(tag)}`)} className="h-8 rounded-full border border-zinc-200 px-3 text-[13px] hover:bg-zinc-50">
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="border-t border-zinc-200 px-5 py-3 text-xs text-muted">
              Found it somewhere else?{" "}
              <button type="button" onClick={() => { onClose(); openCapture(); }} className="font-medium text-indigo-600 underline">Capture a link</button>
            </p>
          </>
        ) : (
          <>
            <div className="flex max-h-[60vh] flex-col overflow-y-auto p-2">
              {!query.trim() && <p className="px-3 py-6 text-center text-[13px] text-muted">Type to search your captures, boards and notes.</p>}
              {groups.map((group) => (
                <section key={group.label} className="flex flex-col">
                  <h3 className="px-3 pt-3 pb-1.5 text-xs font-medium text-muted">{group.label} · {group.count}</h3>
                  {group.rows.map((row) => {
                    const index = rows.indexOf(row);
                    return (
                      <button
                        key={row.key}
                        type="button"
                        onClick={() => go(row.to)}
                        onMouseEnter={() => setActive(index)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left ${index === active ? "bg-[#f3f2ee]" : ""}`}
                      >
                        {row.thumb}
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium">
                            {highlight(row.title, query).map((piece, i) =>
                              piece.match ? <mark key={i} className="rounded-sm bg-[#e0e2fd] text-inherit">{piece.text}</mark> : piece.text,
                            )}
                          </span>
                          <span className="block truncate text-xs text-muted">{row.detail}</span>
                        </span>
                      </button>
                    );
                  })}
                </section>
              ))}
            </div>
            <p className="border-t border-zinc-200 px-5 py-3 text-xs text-muted">Enter to open · arrow keys to move</p>
          </>
        )}
      </div>
    </div>
  );
}