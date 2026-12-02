import { useApp } from "../lib/AppContext";
import type { Capture } from "../lib/feed";
import AddToBoard from "./AddToBoard";
import { CloseIcon } from "./icons";
import TagMenu from "./TagMenu";

type SelectionBarProps = { captures: Capture[]; allTags: string[]; onClear: () => void; onDelete: () => void };


/** Actions for the cards ticked in the feed. */
export default function SelectionBar({ captures, allTags, onClear, onDelete }: SelectionBarProps) {
  const { openNewBoard } = useApp();

  return (
    <div role="toolbar" aria-label="Selected captures" className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full bg-zinc-900 py-2 pr-2 pl-3 text-[13px] text-white shadow-xl">
      <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs font-semibold">{captures.length}</span>
      <span className="mr-2 ml-1">selected</span>
      <span className="h-5 w-px bg-white/20" />
      <AddToBoard captures={captures} variant="bar" />
      <button type="button" onClick={() => openNewBoard(captures)} className="rounded-full px-3 py-1.5 hover:bg-white/10">
        New board from selection
      </button>
      <TagMenu captures={captures} allTags={allTags} />
      <button type="button" onClick={onDelete} className="rounded-full px-3 py-1.5 text-red-300 hover:bg-white/10">
        Delete
      </button>
      <button type="button" aria-label="Clear selection" onClick={onClear} className="rounded-full p-1.5 text-white/70 hover:bg-white/10">
        <CloseIcon />
      </button>
    </div>
  );
}