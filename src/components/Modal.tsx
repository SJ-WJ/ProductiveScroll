import { useEffect, useId, type ReactNode } from "react";
import { CloseIcon } from "./icons";

type ModalProps = { title: string; onClose: () => void; children: ReactNode };

/** A centred dialog. Escape, the ✕ or a click outside closes it. */
export default function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-zinc-900/30 p-4 pt-[10vh]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(e) => e.stopPropagation()}
        className="flex w-full max-w-130 flex-col gap-5 rounded-[20px] bg-paper p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-md p-1 text-muted hover:bg-zinc-100">
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}