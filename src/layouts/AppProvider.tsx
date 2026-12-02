import { useCallback, useEffect, useState } from "react";
import { Outlet, useSearchParams } from "react-router";
import CaptureModal from "../components/CaptureModal";
import NewBoardModal from "../components/NewBoardModal";
import SearchDialog from "../components/SearchDialog";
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
  const [searching, setSearching] = useState(false);

  // The capture modal is open whenever the URL has ?capture=... (the extension will open /?capture=<link>)
  const [params, setParams] = useSearchParams();
  const captureUrl = params.get("capture");

  const app: App = {
    boards,
    refreshKey,
    refresh: useCallback(() => setRefreshKey((k) => k + 1), []),
    openCapture: () => setParams((p) => { p.set("capture", ""); return p; }),
    openNewBoard: (captures = []) => setNewBoardFor(captures),
    openSearch: () => setSearching(true),
    notify: setToast,
  };
  const closeCapture = () => setParams((p) => { p.delete("capture"); return p; });
  const hideToast = useCallback(() => setToast(null), []);

  // ⌘K (Mac) or Ctrl+K (Windows) opens search from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearching(true);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <AppContext value={app}>
      <Outlet />
      {captureUrl !== null && <CaptureModal initialUrl={captureUrl} onClose={closeCapture} />}
      {newBoardFor && <NewBoardModal captures={newBoardFor} onClose={() => setNewBoardFor(null)} />}
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
      {toast && <Toast toast={toast} onDone={hideToast} />}
    </AppContext>
  );
}