import { useRef, useState, type FormEvent } from "react";
import { useApp } from "../lib/AppContext";
import type { Capture } from "../lib/feed";
import { addTag } from "../lib/tagActions";
import { cleanTag } from "../lib/tags";
import { useDismiss } from "../lib/useDismiss";

type TagMenuProps = { captures: Capture[]; allTags: string[] };

/** "Tag" in the selection bar: add one tag to every selected capture. */
export default function TagMenu({ captures, allTags }: TagMenuProps) {
  const { refresh, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, () => setOpen(false));

  const typed = cleanTag(text);
  const suggestions = allTags.filter((t) => t.includes(typed) && t !== typed).slice(0, 6);

  async function apply(tag: string) {
    if (!tag) return;
    setOpen(false);
    setText("");
    try {
      await addTag(captures, tag);
      refresh();
      notify({ text: `Tagged ${captures.length} ${captures.length === 1 ? "capture" : "captures"} "${tag}"` });
    } catch {
      notify({ text: "Couldn't add the tag. Please try again." });
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    apply(typed);
  }

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full px-3 py-1.5 hover:bg-white/10">
        Tag
      </button>
      {open && (
        <form
          onSubmit={handleSubmit}
          aria-label="Tag selected captures"
          className="absolute bottom-full left-1/2 mb-4 flex w-64 -translate-x-1/2 flex-col gap-1 rounded-tile border border-zinc-200 bg-white p-2 text-zinc-900 shadow-xl"
        >
          <input
            autoFocus
            aria-label="Tag name"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a tag, then press Enter"
            className="h-9 rounded-full bg-[#f3f2ee] px-3.5 text-[13px] focus:outline-none"
          />
          {suggestions.map((tag) => (
            <button key={tag} type="button" onClick={() => apply(tag)} className="rounded-md px-3 py-1.5 text-left text-[13px] hover:bg-zinc-50">
              {tag}
            </button>
          ))}
        </form>
      )}
    </div>
  );
}