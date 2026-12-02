import { useEffect, useState, type KeyboardEvent } from "react";
import { Link } from "react-router";
import { useApp } from "../lib/AppContext";
import { boardsWith } from "../lib/board";
import type { Capture } from "../lib/feed";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import { supabase } from "../lib/supabase";
import { timeAgo } from "../lib/timeAgo";
import AddToBoard from "./AddToBoard";
import DeleteDialog from "./DeleteDialog";
import { CloseIcon } from "./icons";
import ImageField from "./ImageField";
import { useCaptureNotes } from "../board/useCaptureNotes";

type CaptureDetailProps = { capture: Capture; onClose: () => void };

const heading = "text-[13px] font-semibold";
const dashedPill = "h-9 rounded-full border border-dashed border-zinc-300 px-3.5 text-[13px] text-muted hover:bg-zinc-50";

export default function CaptureDetail({ capture, onClose }: CaptureDetailProps) {
  const { boards: allBoards, refresh } = useApp();
  const boards = boardsWith(allBoards ?? [], capture.id);
  const notes = useCaptureNotes(capture.id, boards);
  const [title, setTitle] = useState(capture.title ?? "");
  const [imageUrl, setImageUrl] = useState("");
  const [newTag, setNewTag] = useState<string | null>(null); // null = the "+ Add tag" button is showing
  const [confirmDelete, setConfirmDelete] = useState(false);
  const host = hostOf(capture.url);

  useEffect(() => {
    if (confirmDelete) return; // Escape closes the dialog first
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmDelete, onClose]);

  async function save(changes: Partial<Capture>) {
    await supabase.from("captures").update(changes).eq("id", capture.id);
    refresh();
  }

  function saveTitle() {
    const next = title.trim() || null;
    if (next !== capture.title) save({ title: next });
  }

  function addTag() {
    const tag = newTag?.trim().toLowerCase();
    if (tag && !capture.tags.includes(tag)) save({ tags: [...capture.tags, tag] });
    setNewTag(null);
  }

  function handleTagKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") addTag();
    if (e.key === "Escape") {
      e.stopPropagation();
      setNewTag(null);
    }
  }

  async function deleteCapture() {
    await supabase.from("captures").delete().eq("id", capture.id);
    refresh();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-zinc-900/30" onMouseDown={onClose}>
      <aside
        role="dialog"
        aria-label="Capture details"
        onMouseDown={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-120 flex-col border-l border-zinc-200 bg-white"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-md p-1 text-muted hover:bg-zinc-100">
            <CloseIcon />
          </button>
          <a href={capture.url} target="_blank" rel="noreferrer" className="flex h-9 items-center rounded-full border border-zinc-300 px-4 text-[13px] font-medium hover:bg-zinc-50">
            Open original
          </a>
        </div>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-5">
          {capture.thumbnail_url ? (
            <div className="flex flex-col items-end gap-1.5">
              <img src={capture.thumbnail_url} alt="" className="max-h-80 w-full rounded-tile bg-zinc-200 object-cover" />
              <button type="button" onClick={() => save({ thumbnail_url: null })} className="text-xs text-muted underline hover:text-zinc-900">
                Remove image
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 rounded-tile border border-dashed border-zinc-300 bg-[#f3f2ee] p-4">
              <label htmlFor="detail-image" className={heading}>Add an image</label>
              <ImageField id="detail-image" value={imageUrl} onChange={setImageUrl} />
              {imageUrl && (
                <button type="button" onClick={() => save({ thumbnail_url: imageUrl.trim() })} className="h-9 w-fit rounded-full bg-indigo-600 px-4 text-[13px] font-semibold text-white hover:bg-indigo-700">
                  Use this image
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="w-fit rounded-full bg-zinc-100 px-2 py-0.5 text-2xs font-medium">{SOURCE_LABELS[capture.source]}</span>
            <input
              aria-label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              placeholder={host}
              className="-mx-2 rounded-md px-2 py-1 text-xl font-semibold hover:bg-zinc-50 focus:bg-zinc-50 focus:outline-none"
            />
            <p className="text-[13px] text-muted">{[capture.author ?? host, `saved ${timeAgo(capture.created_at)}`].join(" · ")}</p>
          </div>

          <section className="flex flex-col gap-2.5">
            <h3 className={heading}>Tags</h3>
            <div className="flex flex-wrap gap-2">
              {capture.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  aria-label={`Remove tag ${tag}`}
                  onClick={() => save({ tags: capture.tags.filter((t) => t !== tag) })}
                  className="group flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 text-[13px] hover:border-red-200 hover:bg-red-50"
                >
                  {tag} <span className="hidden text-danger group-hover:inline">×</span>
                </button>
              ))}
              {newTag === null ? (
                <button type="button" onClick={() => setNewTag("")} className={dashedPill}>+ Add tag</button>
              ) : (
                <input
                  autoFocus
                  aria-label="New tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={handleTagKey}
                  onBlur={addTag}
                  className="h-9 w-36 rounded-full border border-indigo-600 px-3.5 text-[13px] focus:outline-none"
                />
              )}
            </div>
          </section>

          <section className="flex flex-col gap-2.5">
            <h3 className={heading}>Boards</h3>
            <div className="flex flex-wrap gap-2">
              {boards.map((board) => (
                <Link key={board.id} to={`/boards/${board.id}`} className="flex h-9 items-center rounded-full bg-[#eeeffe] px-3.5 text-[13px] font-medium text-indigo-700">
                  {board.name}
                </Link>
              ))}
              <AddToBoard captures={[capture]} variant="dashed" />
            </div>
          </section>

          <section className="flex flex-col gap-2.5">
            <h3 className={heading}>Notes</h3>
            {notes.map((note, i) => (
              <div key={i} className="flex flex-col gap-1.5 rounded-lg border border-[#f3e3a1] bg-[#fefbea] p-3.5">
                <p className="text-[13px] whitespace-pre-line">{note.text}</p>
                <Link to={`/boards/${note.boardId}`} className="text-xs text-muted underline hover:text-zinc-900">on {note.boardName}</Link>
              </div>
            ))}
            {notes.length === 0 && (
              <p className="rounded-lg bg-[#f3f2ee] p-3.5 text-[13px] text-muted">
                No notes yet. Notes are written next to this capture on a board, then linked to it.{" "}
                {boards[0] && (
                  <Link to={`/boards/${boards[0].id}`} className="font-medium text-indigo-600 underline">Open {boards[0].name}</Link>
                )}
              </p>
            )}
          </section>
        </div>

        <div className="border-t border-zinc-200 px-5 py-4">
          <button type="button" onClick={() => setConfirmDelete(true)} className="rounded-md px-2 py-2 text-sm font-medium text-danger hover:bg-red-50">
            Delete capture
          </button>
        </div>

        {/* Inside the panel, so clicks in the dialog don't count as clicks outside the panel */}
        {confirmDelete && (
          <DeleteDialog captures={[capture]} boards={boards} onCancel={() => setConfirmDelete(false)} onConfirm={deleteCapture} />
        )}
      </aside>
    </div>
  );
}
