import { useCallback, useState } from "react";
import { Outlet, useSearchParams } from "react-router";
import CaptureModal from "../components/CaptureModal";
import NewBoardModal from "../components/NewBoardModal";
import Toast from "../components/Toast";
import { AppContext, type App, type Toast as ToastData } from "../lib/AppContext";
import type { Capture } from "../lib/feed";
import { useBoards } from "../lib/useBoards";

/**
 * Holds the shared app state (boards, refresh, modals, toasts) for every signed-in page,
 * including the full-screen board page, which doesn't use the sidebar layout.
 */
export default function AppProvider() {
  const [refreshKey, setRefreshKey] = useState(0); // bumped after any change so captures and boards reload
  const boards = useBoards(refreshKey);
  const [newBoardFor, setNewBoardFor] = useState<Capture[] | null>(null); // null = modal closed
  const [toast, setToast] = useState<ToastData | null>(null);

  // The capture modal is open whenever the URL has ?capture=... (the extension will open /?capture=<link>)
  const [params, setParams] = useSearchParams();
  const captureUrl = params.get("capture");

  const app: App = {
    boards,
    refreshKey,
    refresh: useCallback(() => setRefreshKey((k) => k + 1), []),
    openCapture: () => setParams((p) => { p.set("capture", ""); return p; }),
    openNewBoard: (captures = []) => setNewBoardFor(captures),
    notify: setToast,
  };
  const closeCapture = () => setParams((p) => { p.delete("capture"); return p; });
  const hideToast = useCallback(() => setToast(null), []);

  return (
    <AppContext value={app}>
      <Outlet />
      {captureUrl !== null && <CaptureModal initialUrl={captureUrl} onClose={closeCapture} />}
      {newBoardFor && <NewBoardModal captures={newBoardFor} onClose={() => setNewBoardFor(null)} />}
      {toast && <Toast toast={toast} onDone={hideToast} />}
    </AppContext>
  );
}