import { useState, type KeyboardEvent } from "react";

type TagInputProps = { tags: string[]; onChange: (tags: string[]) => void };

/** Type a tag and press Enter or comma to add it. Backspace on an empty box removes the last one. */
export default function TagInput({ tags, onChange }: TagInputProps) {
  const [draft, setDraft] = useState("");

  function addDraft() {
    const tag = draft.trim().toLowerCase();
    if (tag && !tags.includes(tag)) onChange([...tags, tag]);
    setDraft("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addDraft();
    } else if (e.key === "Backspace" && !draft && tags.length) {
      onChange(tags.slice(0, -1));
    }
  }

  return (
    <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-field border border-zinc-300 bg-white px-2 py-1.5 focus-within:border-indigo-600">
      {tags.map((tag) => (
        <button
          key={tag}
          type="button"
          aria-label={`Remove tag ${tag}`}
          onClick={() => onChange(tags.filter((t) => t !== tag))}
          className="rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
        >
          {tag}
        </button>
      ))}
      <input
        id="tags"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={addDraft}
        placeholder={tags.length ? "Add a tag" : "e.g. urban design"}
        className="min-w-24 flex-1 bg-transparent px-1.5 text-sm focus:outline-none"
      />
    </div>
  );
}