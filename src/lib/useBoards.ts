import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type BoardSummary = { id: string; name: string };

export function useBoards() {
  const [boards, setBoards] = useState<BoardSummary[]>([]);

  useEffect(() => {
    supabase
      .from("boards")
      .select("id, name")
      .order("updated_at", { ascending: false })
      .then(({ data }) => setBoards(data ?? []));
  }, []);

  return boards;
}