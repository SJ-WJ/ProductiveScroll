import type { Source } from "./parseLink";

export type Capture = {
  id: string;
  url: string;
  source: Source;
  title: string | null;
  author: string | null;
  thumbnail_url: string | null;
  tags: string[];
  created_at: string;
};

export type Kind = "video" | "image" | "post" | "article";

export const KIND_LABELS: Record<Kind, string> = { video: "Video", image: "Image", post: "Post", article: "Article" };

const KIND_OF: Record<Source, Kind> = {
  youtube: "video",
  tiktok: "video",
  vimeo: "video",
  instagram: "image",
  x: "post",
  reddit: "post",
  substack: "article",
  web: "article",
  upload: "image",
};

export const kindOf = (source: Source): Kind => KIND_OF[source] ?? "article";

export type Filters = { sources: Source[]; kind: Kind | null; tag: string | null };

export const NO_FILTERS: Filters = { sources: [], kind: null, tag: null };

export function filterCaptures(captures: Capture[], { sources, kind, tag }: Filters) {
  return captures.filter(
    (c) =>
      (sources.length === 0 || sources.includes(c.source)) &&
      (!kind || kindOf(c.source) === kind) &&
      (!tag || c.tags.includes(tag)),
  );
}

/** Counts how often each value appears, most common first (ties in A–Z order). */
export function countValues(values: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

const WEEK = 7 * 24 * 60 * 60 * 1000;

export const isNew = (capture: Capture, now = Date.now()) => now - new Date(capture.created_at).getTime() < WEEK;