export type Source = "youtube" | "tiktok" | "instagram" | "x" | "reddit" | "substack" | "vimeo" | "web" | "upload";

export const SOURCE_LABELS: Record<Source, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  x: "X",
  reddit: "Reddit",
  substack: "Substack",
  vimeo: "Vimeo",
  web: "Web",
  upload: "Upload",
};

const DOMAINS: [string, Source][] = [
  ["youtube.com", "youtube"],
  ["youtu.be", "youtube"],
  ["tiktok.com", "tiktok"],
  ["instagram.com", "instagram"],
  ["x.com", "x"],
  ["twitter.com", "x"],
  ["reddit.com", "reddit"],
  ["substack.com", "substack"],
  ["vimeo.com", "vimeo"],
];

export type ParsedLink = { url: string; host: string; source: Source };

/** Turns whatever the user pasted into a clean link, or null if it isn't one. */
export function parseLink(input: string): ParsedLink | null {
  const text = input.trim();
  if (!text || /\s/.test(text)) return null;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (!url.hostname.includes(".")) return null;

  const host = url.hostname.replace(/^www\./, "");
  const source = DOMAINS.find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] ?? "web";
  return { url: url.href, host, source };
}

export const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");