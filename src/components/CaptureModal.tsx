import { useEffect, useState } from "react";
import { useApp } from "../lib/AppContext";
import { addToBoard } from "../lib/boardActions";
import { parseLink, SOURCE_LABELS } from "../lib/parseLink";
import { fetchPreview, type Preview } from "../lib/preview";
import { supabase } from "../lib/supabase";
import { uploadImage } from "../lib/uploadImage";
import { inputClass, labelClass } from "./AuthCard";
import { AlertIcon, LinkIcon } from "./icons";
import ImageField from "./ImageField";
import Modal from "./Modal";
import TagInput from "./TagInput";
import UploadPicker from "./UploadPicker";

type CaptureModalProps = { initialUrl: string; onClose: () => void };

const optional = <span className="font-normal text-muted"> optional</span>;
const MAX_UPLOAD_MB = 10;
const placeholderBox = "flex h-28 items-center justify-center gap-2 rounded-tile border border-dashed border-zinc-300 text-[13px] text-muted";

export default function CaptureModal({ initialUrl, onClose }: CaptureModalProps) {
  const { boards, refresh, notify } = useApp();
  const [mode, setMode] = useState<"link" | "image">("link");
  const [file, setFile] = useState<File | null>(null);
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
  const canSave = mode === "image" ? file !== null : processed !== null;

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


  // What gets saved: a link (with its preview), or an uploaded image
  async function captureFields() {
    if (mode === "image") {
      const imageLink = await uploadImage(file!);
      return { url: imageLink, source: "upload", title: title.trim() || null, author: null, thumbnail_url: imageLink };
    }
    return {
      url: parsed!.url,
      source: parsed!.source,
      title: preview?.title ?? (title.trim() || null),
      author: preview?.author ?? null,
      thumbnail_url: preview?.thumbnailUrl ?? (imageUrl.trim() || null),
    };
  }

  async function handleSave() {
    if (mode === "image" && file && file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      return setError(`That image is over ${MAX_UPLOAD_MB} MB. Try a smaller one.`);
    }
    setBusy(true);
    setError("");

    let fields;
    try {
      fields = await captureFields();
    } catch {
      setBusy(false);
      return setError("Couldn't upload the image. Please try again.");
    }

    const { data, error } = await supabase
      .from("captures")
      .insert({ ...fields, tags })
      .select("id")
      .single();

    if (!error && boardId) {
      try {
        await addToBoard(boardId, [data.id]);
      } catch {
        notify({ text: "Saved, but couldn't add it to the board." });
      }
    }

    setBusy(false);
    if (error) return setError("Couldn't save this capture. Please try again.");
    refresh();
    onClose();
  }

  return (
    <Modal title={mode === "link" ? "Capture a link" : "Capture an image"} onClose={onClose}>
      <div role="group" aria-label="What to capture" className="flex w-fit rounded-full bg-[#efeeea] p-1 text-[13px]">
        {(["link", "image"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => { setMode(m); setError(""); }}
            className={`rounded-full px-4 py-1.5 ${mode === m ? "bg-white font-medium shadow-sm" : "text-muted hover:text-zinc-900"}`}
          >
            {m === "link" ? "Link" : "Image"}
          </button>
        ))}
      </div>

      {mode === "image" ? (
        <>
          <UploadPicker file={file} onChange={setFile} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="upload-title" className={labelClass}>Title{optional}</label>
            <input id="upload-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Whiteboard from Tuesday's meeting" className={inputClass} />
          </div>
        </>
      ) : (
        <>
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
                <ImageField id="image" value={imageUrl} onChange={setImageUrl} />
              </div>
            </>
          )}
        </>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="tags" className={labelClass}>Tags{optional}</label>
        <TagInput tags={tags} onChange={setTags} />
      </div>

      {canSave && boards && boards.length > 0 && (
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
          disabled={!canSave || busy}
          className="h-11 rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-zinc-200 disabled:text-zinc-400"
        >
          {busy ? "Saving…" : "Save"}
        </button>
      </div>

      {mode === "link" && preview && (
        <p className="rounded-lg bg-[#efeeea] p-3 text-xs text-muted">
          If a site blocks previews, the link still saves. You can add a title and image yourself.
        </p>
      )}
    </Modal>
  );
}