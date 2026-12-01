import { useRef, useState } from "react";
import { uploadImage } from "../lib/uploadImage";
import { inputClass } from "./AuthCard";

type ImageFieldProps = { id: string; value: string; onChange: (url: string) => void };

/** Paste an image link, or upload a file from the computer. */
export default function ImageField({ id, value, onChange }: ImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      onChange(await uploadImage(file));
    } catch {
      setError("Upload failed. Try a smaller image or paste a link instead.");
    }
    setUploading(false);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <input id={id} type="url" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Paste an image link" className={`${inputClass} min-w-0 flex-1`} />
        <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="h-11 rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium hover:bg-zinc-50 disabled:opacity-60">
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden aria-label="Upload image" onChange={(e) => handleFile(e.target.files?.[0])} />
      </div>
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}