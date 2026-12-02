import { useEffect, useRef, useState } from "react";
import { useValue, type Editor, type TLShape, type TLShapeId } from "tldraw";
import { CloseIcon, PlusIcon } from "../components/icons";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import { useDismiss } from "../lib/useDismiss";
import { captureShapes, isCaptureShape, linkShapes } from "./canvas";
import { useCaptureById } from "./capturesContext";
import { linkedIds, plainText } from "./links";

type NotePanelProps = { editor: Editor; noteId: TLShapeId; status: string };

/** Shown instead of the feed tray while a note is selected (the D16 design). */
export default function NotePanel({ editor, noteId, status }: NotePanelProps) {
  const [linking, setLinking] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismiss(menuRef, linking, () => setLinking(false));

  // useValue re-runs whenever what it reads on the canvas changes, so this panel stays live
  const text = useValue("note text", () => {
    const note = editor.getShape(noteId);
    return note?.type === "note" ? plainText(note.props.richText) : "";
  }, [editor, noteId]);
  const linked = useValue("linked shapes", () => {
    const bindings = editor.store.query.records("binding").get();
    return linkedIds(bindings, noteId).flatMap((id) => editor.getShape(id as TLShapeId) ?? []);
  }, [editor, noteId]);
  const cards = useValue("capture cards", () => captureShapes(editor), [editor]);
  const unlinkedCards = cards.filter((card) => !linked.some((shape) => shape.id === card.id));

  // Highlight the linked shapes on the board while the note is selected
  useEffect(() => {
    editor.setHintingShapes(linked.map((s) => s.id));
    return () => { editor.setHintingShapes([]); };
  }, [editor, linked]);

  const [title, ...rest] = text.split("\n");

  return (
    <aside aria-label="Note" className="flex w-90 shrink-0 flex-col border-l border-zinc-200 bg-white">
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
        <p className="flex items-center gap-2 text-[13px] text-muted">
          <span className="h-3 w-3 rounded-sm bg-[#fde68a]" /> Note · {status}
        </p>
        <button type="button" aria-label="Close note" onClick={() => editor.selectNone()} className="rounded-md p-1 text-muted hover:bg-zinc-100">
          <CloseIcon />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{title || "Empty note"}</h2>
          {rest.length > 0 && <p className="text-sm whitespace-pre-line text-zinc-700">{rest.join("\n")}</p>}
          <p className="text-xs text-muted">Double-click the note on the board to edit it.</p>
        </div>

        <section className="flex flex-col gap-2">
          <h3 className="text-[13px] font-semibold">Linked to</h3>
          {linked.length === 0 && <p className="text-[13px] text-muted">Nothing yet. Link a capture, or draw an arrow from this note to anything on the board.</p>}
          {linked.map((shape) => <LinkedItem key={shape.id} shape={shape} onClick={() => editor.select(shape.id)} />)}

          <div ref={menuRef} className="relative">
            <button type="button" aria-expanded={linking} onClick={() => setLinking(!linking)} className="h-9 rounded-full border border-dashed border-zinc-300 px-3.5 text-[13px] text-muted hover:bg-zinc-50">
              + Link a capture
            </button>
            {linking && (
              <div role="menu" className="absolute top-full left-0 z-10 mt-2 flex max-h-64 w-72 flex-col overflow-y-auto rounded-tile border border-zinc-200 bg-white p-1.5 shadow-xl">
                {unlinkedCards.length === 0 && <p className="px-3 py-2 text-[13px] text-muted">Every capture on this board is already linked.</p>}
                {unlinkedCards.map((card) => (
                  <CaptureOption key={card.id} captureId={card.props.captureId} onClick={() => { linkShapes(editor, noteId, card.id); setLinking(false); }} />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <p className="border-t border-zinc-200 px-5 py-4 text-xs text-muted">
        Linked items are highlighted on the board. This note also appears on each linked capture's detail panel.
      </p>
    </aside>
  );
}

const itemClass = "flex w-full items-center gap-3 rounded-lg border border-[#f3e3a1] bg-[#fefbea] p-2.5 text-left hover:border-[#e9cf6b]";

function LinkedItem({ shape, onClick }: { shape: TLShape; onClick: () => void }) {
  const capture = useCaptureById(isCaptureShape(shape) ? shape.props.captureId : "");

  if (shape.type === "note") {
    return (
      <button type="button" onClick={onClick} className={itemClass}>
        <span className="h-9 w-9 shrink-0 rounded-md bg-[#fde68a]" />
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-medium">{plainText(shape.props.richText) || "Empty note"}</span>
          <span className="block text-xs text-muted">Sticky note on this board</span>
        </span>
      </button>
    );
  }

  return (
    <button type="button" onClick={onClick} className={itemClass}>
      <span className="h-9 w-9 shrink-0 overflow-hidden rounded-md bg-zinc-200">
        {capture?.thumbnail_url && <img src={capture.thumbnail_url} alt="" className="h-full w-full object-cover" />}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-medium">{capture ? capture.title ?? hostOf(capture.url) : shape.type}</span>
        <span className="block truncate text-xs text-muted">
          {capture ? [SOURCE_LABELS[capture.source], capture.author].filter(Boolean).join(" · ") : "On this board"}
        </span>
      </span>
    </button>
  );
}

function CaptureOption({ captureId, onClick }: { captureId: string; onClick: () => void }) {
  const capture = useCaptureById(captureId);
  return (
    <button type="button" role="menuitem" onClick={onClick} className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-zinc-50">
      <PlusIcon />
      <span className="truncate">{capture ? capture.title ?? hostOf(capture.url) : "Deleted capture"}</span>
    </button>
  );
}