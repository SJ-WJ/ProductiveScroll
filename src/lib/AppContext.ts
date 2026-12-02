import { createContext, useContext } from "react";
import type { Board } from "./board";
import type { Capture } from "./feed";

export type Toast = { text: string; link?: { to: string; label: string } };

/** Shared app state, provided by AppLayout to every page and modal inside it. */
export type App = {
  boards: Board[] | null;
  refreshKey: number;
  refresh: () => void; // reload captures and boards after a change
  openCapture: () => void;
  openNewBoard: (captures?: Capture[]) => void;
  openSearch: () => void;
  notify: (toast: Toast) => void;
};

export const AppContext = createContext<App | null>(null);

export function useApp() {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp must be used inside AppLayout");
  return app;
}