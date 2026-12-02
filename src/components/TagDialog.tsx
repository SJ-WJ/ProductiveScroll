import { useState, type FormEvent } from "react";
import { useApp } from "../lib/AppContext";
import type { Capture } from "../lib/feed";
import { deleteTag, renameTag } from "../lib/tagActions";
import { cleanTag } from "../lib/tags";
import { inputClass, labelClass } from "./AuthCard";
import Modal from "./Modal";
import type { TagAction } from "./TagCard";

type TagDialogProps = {
  action: TagAction;
  tag: string;
  allTags: string[];
  captures: Capture[];
  onClose: () => void;
};

const TITLES: Record<TagAction, (tag: string) => string> = {
  rename: (tag) => `Rename "${tag}"`,
  merge: (tag) => `Merge "${tag}" into another tag`,
  delete: (tag) => `Delete "${tag}"?`,
};

/** Rename, merge or delete a tag across every capture that has it. */
export default function TagDialog({ action, tag, allTags, captures, onClose }: TagDialogProps) {
  const { refresh, notify } = useApp();
  const others = allTags.filter((t) => t !== tag);
  const [value, setValue] = useState(action === "rename" ? tag : others[0] ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const count = captures.filter((c) => c.tags.includes(tag)).length;
  const target = cleanTag(value);
  const mergesOnRename = action === "rename" && target !== tag && others.includes(target);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (action !== "delete" && (!target || target === tag)) return onClose();

    setBusy(true);
    try {
      if (action === "delete") await deleteTag(captures, tag);
      else await renameTag(captures, tag, target);
      refresh();
      notify({ text: action === "delete" ? `Deleted "${tag}"` : action === "merge" || mergesOnRename ? `Merged into "${target}"` : `Renamed to "${target}"` });
      onClose();
    } catch {
      setError("Couldn't update the tag. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Modal title={TITLES[action](tag)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {action === "rename" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tag-name" className={labelClass}>New name</label>
            <input id="tag-name" autoFocus value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
            {mergesOnRename && <p className="text-xs text-muted">"{target}" already exists, so the two tags will be merged.</p>}
          </div>
        )}

        {action === "merge" && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="merge-into" className={labelClass}>Merge into</label>
            <select id="merge-into" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass}>
              {others.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <p className="text-xs text-muted">The {count} {count === 1 ? "capture" : "captures"} tagged "{tag}" will be tagged "{target}" instead.</p>
          </div>
        )}

        {action === "delete" && (
          <p className="text-[13px] text-muted">
            "{tag}" will be removed from {count} {count === 1 ? "capture" : "captures"}. The captures themselves stay in your library.
          </p>
        )}

        {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-11 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium hover:bg-zinc-50">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || (action === "merge" && others.length === 0)}
            className={`h-11 rounded-full px-6 text-sm font-semibold text-white disabled:opacity-60 ${action === "delete" ? "bg-red-700 hover:bg-red-800" : "bg-indigo-600 hover:bg-indigo-700"}`}
          >
            {busy ? "Saving…" : action === "delete" ? "Delete tag" : action === "merge" ? "Merge" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}