import { supabase } from "./supabase";

// Marks a board as just edited, so "Recently edited" sorting stays right
const touch = (boardId: string) => supabase.from("boards").update({ updated_at: new Date().toISOString() }).eq("id", boardId);

export async function createBoard(name: string, captureIds: string[] = []) {
  const { data, error } = await supabase.from("boards").insert({ name }).select("id").single();
  if (error) throw error;
  if (captureIds.length) await addToBoard(data.id, captureIds);
  return data.id as string;
}

export async function addToBoard(boardId: string, captureIds: string[]) {
  const rows = captureIds.map((capture_id) => ({ board_id: boardId, capture_id }));
  const { error } = await supabase.from("board_captures").upsert(rows, { ignoreDuplicates: true });
  if (error) throw error;
  await touch(boardId);
}

export async function removeFromBoard(boardId: string, captureIds: string[]) {
  const { error } = await supabase.from("board_captures").delete().eq("board_id", boardId).in("capture_id", captureIds);
  if (error) throw error;
  await touch(boardId);
}