import { useEffect, useMemo, useState, type DragEvent } from "react";
import { Link, useParams } from "react-router";
import { loadSnapshot, Tldraw, type Editor, type TLAssetStore, type TLComponents } from "tldraw";
import "tldraw/tldraw.css";
import { addCard, captureShapes, isCaptureShape, matchBoard, saveCanvas } from "../board/canvas";
import { CapturesContext } from "../board/capturesContext";
import { CaptureShapeUtil } from "../board/CaptureShapeUtil";
import FeedTray, { CAPTURE_DRAG_TYPE } from "../board/FeedTray";
import { addToBoard, removeFromBoard } from "../lib/boardActions";
import type { Capture } from "../lib/feed";
import { useBoard, type BoardDetail } from "../lib/useBoard";
import { uploadImage } from "../lib/uploadImage";
import { useCaptures } from "../lib/useCaptures";

const shapeUtils = [CaptureShapeUtil];

// Every tldraw tool and panel, except the top-left menu: the board header sits there
const components: TLComponents = { MenuPanel: null };

// Images dropped or pasted onto a board are stored in Supabase Storage, not inside the canvas data
const assets: TLAssetStore = {
  upload: async (_asset, file) => ({ src: await uploadImage(file) }),
};

export default function BoardPage() {
  const { boardId = "" } = useParams();
  const board = useBoard(boardId);
  const captures = useCaptures(0);

  if (board === undefined || !captures) return null;

  if (board === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper text-center">
        <h1 className="text-xl font-semibold">Board not found</h1>
        <p className="text-[13px] text-muted">It may have been deleted, or the link is wrong.</p>
        <Link to="/boards" className="text-sm font-medium text-indigo-600 underline">Back to boards</Link>
      </div>
    );
  }

  return <BoardCanvas board={board} captures={captures} />;
}

type SaveStatus = "saved" | "saving" | "error";

function BoardCanvas({ board, captures }: { board: BoardDetail; captures: Capture[] }) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [onCanvas, setOnCanvas] = useState<string[]>([]); // ids of the captures drawn on the canvas
  const [status, setStatus] = useState<SaveStatus>("saved");
  const byId = useMemo(() => new Map(captures.map((c) => [c.id, c])), [captures]);

  function handleMount(editor: Editor) {
    if (board.canvas) loadSnapshot(editor.store, { document: board.canvas });
    editor.updateInstanceState({ isGridMode: true });

    if (matchBoard(editor, board.captureIds, byId)) saveCanvas(editor, board.id);

    const bounds = editor.getCurrentPageBounds();
    if (bounds) editor.zoomToBounds(bounds, { targetZoom: 1, inset: 120 });

    setOnCanvas(captureShapes(editor).map((s) => s.props.captureId));
    setEditor(editor);
  }

  // Whenever the user changes the canvas: keep the board's links in step, and save the layout soon after
  useEffect(() => {
    if (!editor) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function save() {
      timer = undefined;
      setStatus("saving");
      setStatus((await saveCanvas(editor!, board.id)) ? "saved" : "error");
    }

    const stop = editor.store.listen(({ changes }) => {
      const stillDrawn = captureShapes(editor).map((s) => s.props.captureId);

      for (const shape of Object.values(changes.added).filter(isCaptureShape)) {
        addToBoard(board.id, [shape.props.captureId]).catch(() => setStatus("error"));
      }
      for (const shape of Object.values(changes.removed).filter(isCaptureShape)) {
        // A capture can be drawn twice (copy and paste), so only unlink it when its last card is gone
        if (!stillDrawn.includes(shape.props.captureId)) {
          removeFromBoard(board.id, [shape.props.captureId]).catch(() => setStatus("error"));
        }
      }

      setOnCanvas(stillDrawn);
      clearTimeout(timer);
      timer = setTimeout(save, 800);
    }, { scope: "document", source: "user" });

    return () => {
      stop();
      if (timer) {
        clearTimeout(timer);
        saveCanvas(editor, board.id); // don't lose the last change when leaving the page
      }
    };
  }, [editor, board.id]);

  function addAtCentre(capture: Capture) {
    if (editor) addCard(editor, capture, editor.getViewportPageBounds().center);
  }

  // Runs before tldraw's own drop handling, so tldraw doesn't treat the capture as a file or link
  function handleDrop(e: DragEvent) {
    const capture = byId.get(e.dataTransfer.getData(CAPTURE_DRAG_TYPE));
    if (!capture || !editor) return;
    e.preventDefault();
    e.stopPropagation();
    addCard(editor, capture, editor.screenToPage({ x: e.clientX, y: e.clientY }));
  }

  return (
    <CapturesContext value={byId}>
      <div className="fixed inset-0 flex bg-paper">
        <div className="relative flex-1" onDropCapture={handleDrop}>
          <Tldraw
            shapeUtils={shapeUtils}
            components={components}
            assets={assets}
            onMount={handleMount}
            licenseKey={import.meta.env.VITE_TLDRAW_LICENSE_KEY}
          />

          <div className="absolute top-4 left-4 z-1000 flex items-center gap-3 rounded-tile border border-zinc-200 bg-white py-2 pr-4 pl-2 shadow-sm">
            <Link to="/boards" aria-label="Back to boards" className="rounded-md px-2 py-1 text-lg leading-none text-muted hover:bg-zinc-100">‹</Link>
            <h1 className="text-sm font-semibold">{board.name}</h1>
            <span className="text-xs text-muted" role="status">
              {status === "saving" ? "Saving…" : status === "error" ? "Couldn't save. Check your connection." : "Saved"}
            </span>
          </div>
        </div>

        <FeedTray captures={captures.filter((c) => !onCanvas.includes(c.id))} onAdd={addAtCentre} />
      </div>
    </CapturesContext>
  );
}