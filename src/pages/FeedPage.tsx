import type { ReactNode } from "react";
import { useOutletContext, useSearchParams } from "react-router";
import CaptureCard from "../components/CaptureCard";
import CaptureDetail from "../components/CaptureDetail";
import FilterBar from "../components/FilterBar";
import { EmptyIcon } from "../components/icons";
import { filterCaptures, isNew, NO_FILTERS, type Filters, type Kind } from "../lib/feed";
import type { Source } from "../lib/parseLink";
import { useCaptures } from "../lib/useCaptures";

export type AppContext = { refreshKey: number; openCapture: () => void };

export default function FeedPage() {
  const { refreshKey, openCapture } = useOutletContext<AppContext>();
  const { captures, reload } = useCaptures(refreshKey);

  // Filters live in the URL (?type=video&tag=coffee), so Back and reload keep them
  const [params, setParams] = useSearchParams();
  const filters: Filters = {
    sources: params.getAll("source") as Source[],
    kind: params.get("type") as Kind | null,
    tag: params.get("tag"),
  };

  function setFilters({ sources, kind, tag }: Filters) {
    setParams((p) => {
      p.delete("source");
      sources.forEach((s) => p.append("source", s));
      if (kind) p.set("type", kind); else p.delete("type");
      if (tag) p.set("tag", tag); else p.delete("tag");
      return p;
    });
  }

  // The open capture is in the URL too (?open=<id>), so it survives a reload and Back closes it
  const openId = params.get("open");
  const selected = captures?.find((c) => c.id === openId);

  function linkTo(id: string) {
    const next = new URLSearchParams(params);
    next.set("open", id);
    return `?${next}`;
  }

  function closeDetail() {
    setParams((p) => { p.delete("open"); return p; });
  }

  if (!captures) return null;

  if (captures.length === 0) {
    return (
      <EmptyState title="Your library is empty" text="Save your first link with Capture. Videos, posts and articles all work.">
        <button type="button" onClick={openCapture} className="h-10 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700">
          Capture a link
        </button>
      </EmptyState>
    );
  }

  const shown = filterCaptures(captures, filters);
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
          {shown.map((capture) => <CaptureCard key={capture.id} capture={capture} to={linkTo(capture.id)} />)}
        </div>
      ) : (
        <EmptyState
          title="No captures match these filters"
          text={withoutTag > 0
            ? `You have ${withoutTag} ${withoutTag === 1 ? "capture" : "captures"} matching the other filters, but none are tagged ${filters.tag}.`
            : "Try removing a filter."}
        >
          {filters.tag && (
            <button type="button" onClick={() => setFilters({ ...filters, tag: null })} className="h-10 rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium hover:bg-zinc-50">
              Remove tag filter
            </button>
          )}
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className="h-10 rounded-full bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-700">
            Clear all filters
          </button>
        </EmptyState>
      )}

      {selected && <CaptureDetail key={selected.id} capture={selected} onClose={closeDetail} onChanged={reload} />}
    </div>
  );
}

type EmptyStateProps = { title: string; text: string; children: ReactNode };

function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-20 text-center">
      <span className="text-muted"><EmptyIcon /></span>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-[13px] text-muted">{text}</p>
      <div className="mt-2 flex gap-2">{children}</div>
    </div>
  );
}