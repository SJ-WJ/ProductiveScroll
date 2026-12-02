import { useState } from "react";
import { Link } from "react-router";
import EmptyState from "../components/EmptyState";
import TagCard, { type TagAction } from "../components/TagCard";
import TagDialog from "../components/TagDialog";
import { useApp } from "../lib/AppContext";
import { cleanTag, sortTags, summariseTags, TAG_SORTS, type TagSort } from "../lib/tags";
import { useCaptures } from "../lib/useCaptures";

const pillLink = "flex h-10 items-center rounded-full px-5 text-sm";

export default function TagsPage() {
  const { refreshKey, openCapture } = useApp();
  const captures = useCaptures(refreshKey);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TagSort>("used");
  const [editing, setEditing] = useState<{ action: TagAction; tag: string } | null>(null);

  if (!captures) return null;

  const summaries = summariseTags(captures);

  if (summaries.length === 0) {
    return (
      <EmptyState
        icon={
          <span className="flex gap-1.5">
            {["research", "read later", "inspiration"].map((t) => (
              <span key={t} className="rounded-full border border-dashed border-zinc-300 px-2.5 py-1 text-2xs">{t}</span>
            ))}
          </span>
        }
        title="No tags yet"
        text="Tags are short labels you add to saves, when you capture them or later from a save's details. They let you filter your library in one click."
      >
        <button type="button" onClick={openCapture} className={`${pillLink} bg-indigo-600 font-semibold text-white hover:bg-indigo-700`}>+ Capture a link</button>
        <Link to="/" className={`${pillLink} border border-zinc-300 bg-white font-medium hover:bg-zinc-50`}>Go to your library</Link>
      </EmptyState>
    );
  }

  const untagged = captures.filter((c) => c.tags.length === 0);
  const shown = sortTags(summaries.filter((s) => s.tag.includes(cleanTag(query))), sort);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Tags</h1>
        <div className="flex items-center gap-3">
          <input
            aria-label="Find a tag"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a tag"
            className="h-10 w-56 rounded-full border border-zinc-200 bg-white px-4 text-[13px] focus:border-indigo-600 focus:outline-none"
          />
          <label htmlFor="tag-sort" className="text-[13px] text-muted">Sort</label>
          <select id="tag-sort" value={sort} onChange={(e) => setSort(e.target.value as TagSort)} className="h-10 rounded-full border border-zinc-200 bg-white px-3.5 text-[13px]">
            {Object.entries(TAG_SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      {untagged.length > 0 && (
        <div className="flex items-center gap-3 rounded-tile bg-[#eeeffe] px-4 py-3 text-[13px] text-indigo-950">
          <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
          <p className="flex-1">
            <strong>{untagged.length} {untagged.length === 1 ? "capture has" : "captures have"} no tags.</strong> Tagging them now makes them easier to find later.
          </p>
          <Link to={`/?open=${untagged[0].id}`} className="font-semibold text-indigo-700 hover:text-indigo-900">Tag them</Link>
        </div>
      )}

      {shown.length > 0
        ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((summary) => (
              <TagCard key={summary.tag} summary={summary} onAction={(action) => setEditing({ action, tag: summary.tag })} />
            ))}
          </div>
        )
        : <p className="text-[13px] text-muted">No tags match "{query}".</p>}

      <p className="text-xs text-muted">
        Open a tag to see its captures in the feed. Use the options menu to rename, merge or delete a tag. Deleting a tag never deletes captures.
      </p>

      {editing && (
        <TagDialog
          action={editing.action}
          tag={editing.tag}
          allTags={summaries.map((s) => s.tag)}
          captures={captures}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}