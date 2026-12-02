import type { Capture } from "./feed";

export type TagSummary = {
  tag: string;
  count: number;
  lastUsed: string; // when the newest capture with this tag was saved
  thumbnails: string[]; // up to 3 pictures for the preview
};

export type TagSort = "used" | "name" | "recent";

export const TAG_SORTS: Record<TagSort, string> = { used: "Most used", name: "Name", recent: "Recently used" };

/** One summary per tag, from the captures (which come newest first). */
export function summariseTags(captures: Capture[]): TagSummary[] {
  const byTag = new Map<string, TagSummary>();
  for (const capture of captures) {
    for (const tag of capture.tags) {
      const summary = byTag.get(tag) ?? { tag, count: 0, lastUsed: capture.created_at, thumbnails: [] };
      summary.count += 1;
      if (capture.created_at > summary.lastUsed) summary.lastUsed = capture.created_at;
      if (capture.thumbnail_url && summary.thumbnails.length < 3) summary.thumbnails.push(capture.thumbnail_url);
      byTag.set(tag, summary);
    }
  }
  return [...byTag.values()];
}

export function sortTags(tags: TagSummary[], sort: TagSort) {
  return [...tags].sort((a, b) => {
    if (sort === "name") return a.tag.localeCompare(b.tag);
    if (sort === "recent") return b.lastUsed.localeCompare(a.lastUsed);
    return b.count - a.count || a.tag.localeCompare(b.tag);
  });
}

/**
 * A capture's tags after renaming `from` to `to`, merging it into `to`, or deleting it (`to` = null).
 * Renaming onto a tag the capture already has merges the two, so a tag never appears twice.
 */
export function retag(tags: string[], from: string, to: string | null) {
  if (!tags.includes(from)) return tags;
  const next = tags.map((t) => (t === from ? to : t)).filter((t): t is string => t !== null);
  return [...new Set(next)];
}

/** Tidies what someone typed into a tag: trimmed, lowercase, single spaces. */
export const cleanTag = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");