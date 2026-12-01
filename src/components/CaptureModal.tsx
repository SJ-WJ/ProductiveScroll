import { useEffect, useState } from "react";
import { parseLink, SOURCE_LABELS } from "../lib/parseLink";
import { fetchPreview, type Preview } from "../lib/preview";
import { supabase } from "../lib/supabase";
import { useBoards } from "../lib/useBoards";
import { inputClass, labelClass } from "./AuthCard";
import { AlertIcon, CloseIcon, LinkIcon } from "./icons";
import TagInput from "./TagInput";

type CaptureModalProps = { initialUrl: string; onClose: () => void; onSaved: () => void };

const optional = <span className="font-normal text-muted"> optional</span>;
const placeholderBox = "flex h-28 items-center justify-center gap-2 rounded-tile border border-dashed border-zinc-300 text-[13px] text-muted";

export default function CaptureModal({ initialUrl, onClose, onSaved }: CaptureModalProps) {
  const boards = useBoards();
  const [link, setLink] = useState(initialUrl);
  const [result, setResult] = useState<{ url: string; preview: Preview | null } | null>(null);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [boardId, setBoardId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const parsed = parseLink(link);
  const url = parsed?.url;
  const processed = result && result.url === url ? result : null; // ignore results for an older link
  const preview = processed?.preview ?? null;

  // Fetch the preview 400ms after the user stops typing
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const preview = await fetchPreview(url);
      if (!cancelled) setResult({ url, preview });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [url]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSave() {
    if (!parsed) return;
    setBusy(true);
    setError("");

    const { data, error } = await supabase
      .from("captures")
      .insert({
        url: parsed.url,
        source: parsed.source,
        title: preview?.title ?? (title.trim() || null),
        author: preview?.author ?? null,
        thumbnail_url: preview?.thumbnailUrl ?? (imageUrl.trim() || null),
        tags,
      })
      .select("id")
      .single();

    const boardError = !error && boardId
      ? (await supabase.from("board_captures").insert({ board_id: boardId, capture_id: data.id })).error
      : null;

    setBusy(false);
    if (error || boardError) setError("Couldn't save this link. Please try again.");
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-900/30 p-4 pt-[10vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="capture-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="flex w-full max-w-130 flex-col gap-5 rounded-[20px] bg-paper p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="capture-title" className="text-lg font-semibold">Capture a link</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-md p-1 text-muted hover:bg-zinc-100">
            <CloseIcon />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="link" className={labelClass}>Link</label>
          <input
            id="link"
            autoFocus
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Paste a link: https://..."
            className={inputClass}
          />
          {!link && <p className="text-xs text-muted">Any link works: a video, a post, an article.</p>}
          {link && !parsed && <p className="text-xs text-danger">That doesn't look like a link yet.</p>}
        </div>

        {!parsed ? (
          <div className={placeholderBox}><LinkIcon /> The preview appears here once the link is processed</div>
        ) : !processed ? (
          <div className={placeholderBox}>Fetching preview…</div>
        ) : preview ? (
          <div className="flex gap-3 rounded-tile border border-zinc-200 bg-white p-2.5">
            <div className="h-26 w-40 shrink-0 overflow-hidden rounded-lg bg-zinc-200">
              {preview.thumbnailUrl && (
                <img src={preview.thumbnailUrl} alt="" onError={(e) => e.currentTarget.remove()} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex min-w-0 flex-col justify-center gap-1.5">
              <span className="w-fit rounded-full bg-zinc-100 px-2 py-0.5 text-2xs font-medium">{SOURCE_LABELS[parsed.source]}</span>
              <p className="line-clamp-2 text-sm font-semibold">{preview.title}</p>
              {preview.author && <p className="truncate text-xs text-muted">{preview.author}</p>}
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-tile border border-dashed border-zinc-300 bg-white p-2.5">
              <div className="flex h-22 w-22 shrink-0 items-center justify-center rounded-lg bg-zinc-100"><LinkIcon /></div>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="w-fit rounded-full bg-zinc-100 px-2 py-0.5 text-2xs font-medium">{SOURCE_LABELS[parsed.source]}</span>
                <p className="text-sm font-semibold text-zinc-900">{parsed.host}</p>
                <p className="truncate text-xs text-muted">{parsed.url.replace(/^https?:\/\/(www\.)?/, "")}</p>
              </div>
            </div>
            <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              <span className="shrink-0"><AlertIcon /></span>
              Preview unavailable. This site didn't share its title or image. The link will still save, and you can fill in the details yourself.
            </p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="title" className={labelClass}>Title{optional}</label>
              <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="image" className={labelClass}>Image{optional}</label>
              <input id="image" type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Paste an image link" className={inputClass} />
            </div>
          </>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="tags" className={labelClass}>Tags{optional}</label>
          <TagInput tags={tags} onChange={setTags} />
        </div>

        {processed && boards.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="board" className={labelClass}>Board{optional}</label>
            <select id="board" value={boardId} onChange={(e) => setBoardId(e.target.value)} className={inputClass}>
              <option value="">No board</option>
              {boards.map((board) => <option key={board.id} value={board.id}>{board.name}</option>)}
            </select>
          </div>
        )}

        {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-11 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium hover:bg-zinc-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!processed || busy}
            className="h-11 rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-zinc-200 disabled:text-zinc-400"
          >
            {busy ? "Saving…" : "Save"}
          </button>
        </div>

        {preview && (
          <p className="rounded-lg bg-[#efeeea] p-3 text-xs text-muted">
            If a site blocks previews, the link still saves. You can add a title and image yourself.
          </p>
        )}
      </div>
    </div>
  );
}