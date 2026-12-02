import { createContext, useContext } from "react";
import type { Capture } from "../lib/feed";

/** Every capture by id, so cards on the canvas can show the latest title and picture. */
export const CapturesContext = createContext<Map<string, Capture>>(new Map());

export const useCaptureById = (id: string) => useContext(CapturesContext).get(id);