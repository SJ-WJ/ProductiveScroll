import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { ImageIcon } from "./icons";

type UploadPickerProps = { file: File | null; onChange: (file: File | null) => void };

/** Choose an image from the computer, or drop one in. Shows a preview once chosen. */
export default function UploadPicker({ file, onChange }: UploadPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  // A temporary link to the file on this computer, just for the preview. Freed when no longer needed.
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type.startsWith("image/")) onChange(dropped);
  }

  return (
    <div className="flex flex-col gap-2">
      {file && previewUrl ? (
        <div className="flex flex-col items-center gap-2 rounded-tile border border-zinc-200 bg-white p-2.5">
          <img src={previewUrl} alt="" className="max-h-56 rounded-lg object-contain" />
          <p className="max-w-full truncate text-xs text-muted">{file.name}</p>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex h-40 flex-col items-center justify-center gap-2 rounded-tile border border-dashed text-[13px] text-muted ${dragging ? "border-indigo-600 bg-[#eeeffe]" : "border-zinc-300"}`}
        >
          <ImageIcon />
          <p>Drop an image here, or</p>
        </div>
      )}

      <button type="button" onClick={() => inputRef.current?.click()} className="h-10 w-fit rounded-full border border-zinc-300 bg-white px-4 text-sm font-medium hover:bg-zinc-50">
        {file ? "Choose a different image" : "Choose an image"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        aria-label="Image file"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}