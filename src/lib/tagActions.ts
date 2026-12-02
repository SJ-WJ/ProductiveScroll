import type { Capture } from "./feed";
import { supabase } from "./supabase";
import { retag } from "./tags";

/** Works out each capture's new tags with `change`, and saves only the ones that changed. */
async function updateTags(captures: Capture[], change: (tags: string[]) => string[]) {
  const updates = captures
    .map((capture) => ({ id: capture.id, before: capture.tags, after: change(capture.tags) }))
    .filter((u) => u.after !== u.before);

  const results = await Promise.all(updates.map((u) => supabase.from("captures").update({ tags: u.after }).eq("id", u.id)));
  if (results.some((r) => r.error)) throw new Error("Couldn't update tags");
  return updates.length;
}

/** Rename a tag everywhere. If `to` already exists, this merges the two. */
export const renameTag = (captures: Capture[], from: string, to: string) => updateTags(captures, (tags) => retag(tags, from, to));

/** Remove a tag from every capture. The captures themselves stay. */
export const deleteTag = (captures: Capture[], tag: string) => updateTags(captures, (tags) => retag(tags, tag, null));

/** Add a tag to each of these captures (skipping ones that already have it). */
export const addTag = (captures: Capture[], tag: string) =>
  updateTags(captures, (tags) => (tags.includes(tag) ? tags : [...tags, tag]));