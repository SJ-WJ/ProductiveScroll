import { useCallback, useEffect, useState } from "react";
import type { Capture } from "./feed";
import { supabase } from "./supabase";

/** Loads the user's captures, newest first. They load again when refreshKey changes or reload() is called. */
export function useCaptures(refreshKey: number) {
  const [captures, setCaptures] = useState<Capture[] | null>(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    supabase
      .from("captures")
      .select("id, url, source, title, author, thumbnail_url, tags, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => setCaptures(data ?? []));
  }, [refreshKey, version]);

  return { captures, reload }; // captures is null while loading
}