import { useRef, useState } from "react";
import { countValues, KIND_LABELS, type Capture, type Filters, type Kind } from "../lib/feed";
import { SOURCE_LABELS, type Source } from "../lib/parseLink";
import { useDismiss } from "../lib/useDismiss";
import { ChevronDownIcon, CloseIcon } from "./icons";

type FilterBarProps = { captures: Capture[]; filters: Filters; onChange: (filters: Filters) => void };

const pill = "h-9 rounded-full px-4 text-sm";
const divider = <span className="mx-1 h-6 w-px bg-zinc-200" />;
const sourceLabel = (source: Source) => (source === "web" ? "Articles and links" : SOURCE_LABELS[source]);

export default function FilterBar({ captures, filters, onChange }: FilterBarProps) {
  const sourceCounts = countValues(captures.map((c) => c.source)) as [Source, number][];
  const tagCounts = countValues(captures.flatMap((c) => c.tags)).slice(0, 8);
  const hasFilters = filters.sources.length > 0 || filters.kind || filters.tag;

  function toggleSource(source: Source) {
    const sources = filters.sources.includes(source)
      ? filters.sources.filter((s) => s !== source)
      : [...filters.sources, source];
    onChange({ ...filters, sources });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SourceMenu counts={sourceCounts} selected={filters.sources} onToggle={toggleSource} />
      {divider}

      {([null, "video", "image", "post", "article"] as (Kind | null)[]).map((kind) => (
        <button
          key={kind ?? "all"}
          type="button"
          aria-pressed={filters.kind === kind}
          onClick={() => onChange({ ...filters, kind })}
          className={`${pill} ${filters.kind === kind ? "bg-zinc-900 font-medium text-white" : "text-zinc-700 hover:bg-zinc-100"}`}
        >
          {kind ? KIND_LABELS[kind] : "All"}
        </button>
      ))}

      {tagCounts.length > 0 && divider}
      {tagCounts.map(([tag, count]) =>
        filters.tag === tag ? (
          <button
            key={tag}
            type="button"
            aria-pressed="true"
            onClick={() => onChange({ ...filters, tag: null })}
            className={`${pill} flex items-center gap-1.5 border border-indigo-600 bg-[#eeeffe] text-[13px] font-medium text-indigo-700`}
          >
            {tag} <CloseIcon />
          </button>
        ) : (
          <button
            key={tag}
            type="button"
            aria-pressed="false"
            onClick={() => onChange({ ...filters, tag })}
            className={`${pill} border border-zinc-200 bg-white text-[13px] hover:bg-zinc-50`}
          >
            {tag} <span className="text-muted">{count}</span>
          </button>
        ),
      )}

      {hasFilters && (
        <button type="button" onClick={() => onChange({ sources: [], kind: null, tag: null })} className="ml-1 text-[13px] font-medium text-indigo-600 underline hover:text-indigo-800">
          Clear filters
        </button>
      )}
    </div>
  );
}

type SourceMenuProps = { counts: [Source, number][]; selected: Source[]; onToggle: (source: Source) => void };

function SourceMenu({ counts, selected, onToggle }: SourceMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  const buttonText =
    selected.length === 0 ? "Source" : selected.length === 1 ? `Source: ${sourceLabel(selected[0])}` : `Source: ${selected.length} selected`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${pill} flex items-center gap-1.5 border text-[13px] ${selected.length ? "border-indigo-600 bg-[#eeeffe] font-medium text-indigo-700" : "border-zinc-200 bg-white"}`}
      >
        {buttonText} <ChevronDownIcon />
      </button>

      {open && (
        <div className="absolute top-11 left-0 z-20 flex w-60 flex-col rounded-tile border border-zinc-200 bg-white p-1.5 shadow-lg">
          {counts.length === 0 && <p className="px-3 py-2 text-[13px] text-muted">Nothing saved yet</p>}
          {counts.map(([source, count]) => (
            <label key={source} className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[13px] ${selected.includes(source) ? "bg-[#eeeffe]" : "hover:bg-zinc-50"}`}>
              <input type="checkbox" checked={selected.includes(source)} onChange={() => onToggle(source)} className="h-4 w-4 accent-indigo-600" />
              <span className="flex-1">{sourceLabel(source)}</span>
              <span className="text-muted">{count}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}