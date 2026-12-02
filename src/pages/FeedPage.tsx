import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import CaptureCard from "../components/CaptureCard";
import CaptureDetail from "../components/CaptureDetail";
import DeleteDialog from "../components/DeleteDialog";
import EmptyState from "../components/EmptyState";
import FilterBar from "../components/FilterBar";
import { EmptyIcon } from "../components/icons";
import SelectionBar from "../components/SelectionBar";
import { useApp } from "../lib/AppContext";
import { filterCaptures, isNew, NO_FILTERS, type Filters, type Kind } from "../lib/feed";
import type { Source } from "../lib/parseLink";
import { supabase } from "../lib/supabase";
import { useCaptures } from "../lib/useCaptures";

const button = "h-10 rounded-full px-4 text-sm font-medium";

export default function FeedPage() {
  const { boards, refreshKey, refresh, openCapture } = useApp();
  const captures = useCaptures(refreshKey);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Filters and the open capture live in the URL (?type=video&open=<id>), so Back and reload keep them
  const [params, setParams] = useSearchParams();
  const filters: Filters = {
    sources: params.getAll("source") as Source[],
    kind: params.get("type") as Kind | null,
    tag: params.get("tag"),
  };
  const open = captures?.find((c) => c.id === params.get("open"));

  function setFilters({ sources, kind, tag }: Filters) {
    setParams((p) => {
      p.delete("source");
      sources.forEach((s) => p.append("source", s));
      if (kind) p.set("type", kind); else p.delete("type");
      if (tag) p.set("tag", tag); else p.delete("tag");
      return p;
    });
  }

  function linkTo(id: string) {
    const next = new URLSearchParams(params);
    next.set("open", id);
    return `?${next}`;
  }

  function closeDetail() {
    setParams((p) => { p.delete("open"); return p; });
  }

  function toggleSelect(id: string) {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  // Escape clears the selection
  useEffect(() => {
    if (!selectedIds.length) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedIds([]);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedIds.length]);

  async function deleteSelected() {
    await supabase.from("captures").delete().in("id", selectedIds);
    setConfirmDelete(false);
    setSelectedIds([]);
    refresh();
  }

  if (!captures) return null;

  if (captures.length === 0) {
    return (
      <EmptyState icon={<EmptyIcon />} title="Your library is empty" text="Save your first link with Capture. Videos, posts and articles all work.">
        <button type="button" onClick={openCapture} className={`${button} bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700`}>
          Capture a link
        </button>
      </EmptyState>
    );
  }

  const shown = filterCaptures(captures, filters);
  const selected = captures.filter((c) => selectedIds.includes(c.id));
  const newCount = captures.filter((c) => isNew(c)).length;
  const withoutTag = filters.tag ? filterCaptures(captures, { ...filters, tag: null }).length : 0;

  return (
    <div className="flex flex-col gap-6">
      <FilterBar captures={captures} filters={filters} onChange={setFilters} />

      <div className="flex items-baseline gap-3">
        <h1 className="text-xl font-semibold">Your library</h1>
        {newCount > 0 && (
          <p className="flex items-center gap-1.5 text-[13px] text-muted">
            <span className="h-2 w-2 rounded-full bg-indigo-600" /> {newCount} new this week
          </p>
        )}
      </div>

      {shown.length > 0 ? (
        <div className="columns-2 gap-4 md:columns-3 lg:columns-4 xl:columns-5 *:mb-4 *:break-inside-avoid">
          {shown.map((capture) => (
            <CaptureCard
              key={capture.id}
              capture={capture}
              to={linkTo(capture.id)}
              selected={selectedIds.includes(capture.id)}
              selecting={selectedIds.length > 0}
              onToggleSelect={() => toggleSelect(capture.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<EmptyIcon />}
          title="No captures match these filters"
          text={withoutTag > 0
            ? `You have ${withoutTag} ${withoutTag === 1 ? "capture" : "captures"} matching the other filters, but none are tagged ${filters.tag}.`
            : "Try removing a filter."}
        >
          {filters.tag && (
            <button type="button" onClick={() => setFilters({ ...filters, tag: null })} className={`${button} border border-zinc-300 bg-white hover:bg-zinc-50`}>
              Remove tag filter
            </button>
          )}
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className={`${button} bg-zinc-900 text-white hover:bg-zinc-700`}>
            Clear all filters
          </button>
        </EmptyState>
      )}

      {selected.length > 0 && (
        <SelectionBar captures={selected} allTags={[...new Set(captures.flatMap((c) => c.tags))]} onClear={() => setSelectedIds([])} onDelete={() => setConfirmDelete(true)} />
      )}
      {confirmDelete && (
        <DeleteDialog
          captures={selected}
          boards={(boards ?? []).filter((b) => b.captures.some((c) => selectedIds.includes(c.id)))}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={deleteSelected}
        />
      )}
      {open && <CaptureDetail key={open.id} capture={open} onClose={closeDetail} />}
    </div>
  );
}