// Vercel server function: GET /api/preview?url=...
// Browsers can't read other sites directly (CORS), so the preview is fetched here on the server.

type Preview = { title: string; author: string | null; thumbnailUrl: string | null };

const OEMBED: Record<string, string> = {
  "youtube.com": "https://www.youtube.com/oembed?format=json&url=",
  "youtu.be": "https://www.youtube.com/oembed?format=json&url=",
  "tiktok.com": "https://www.tiktok.com/oembed?url=",
  "vimeo.com": "https://vimeo.com/api/oembed.json?url=",
  "twitter.com": "https://publish.twitter.com/oembed?omit_script=1&url=",
  "x.com": "https://publish.twitter.com/oembed?omit_script=1&url=",
  "reddit.com": "https://www.reddit.com/oembed?url=",
  "instagram.com": "https://graph.facebook.com/v25.0/instagram_oembed?url=",
};

export async function GET(request: Request) {
  const target = new URL(request.url).searchParams.get("url");
  if (!target || !/^https?:\/\//.test(target)) {
    return Response.json({ error: "A valid link is required" }, { status: 400 });
  }

  const preview = (await fromOEmbed(target)) ?? (await fromOpenGraph(target));
  return preview
    ? Response.json(preview, { headers: { "cache-control": "s-maxage=86400" } })
    : Response.json({ error: "No preview available" }, { status: 404 });
}

function get(url: string) {
  return fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: { "user-agent": "Mozilla/5.0 (compatible; ProductiveScroll/1.0)" },
  });
}

// These sites publish an official "oEmbed" endpoint: preview details anyone can ask for, no login needed
async function fromOEmbed(target: string): Promise<Preview | null> {
  const host = new URL(target).hostname.replace(/^www\./, "");
  const endpoint = Object.entries(OEMBED).find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1];
  if (!endpoint) return null;

  // X's endpoint still expects the old twitter.com address
  const link = host === "x.com" ? target.replace(/\/\/(www\.)?x\.com/, "//twitter.com") : target;

  try {
    const res = await get(endpoint + encodeURIComponent(link));
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; author_name?: string; thumbnail_url?: string; html?: string };

    // Tweets have no title: the post's words are inside the embed's HTML instead
    const title = data.title || tweetText(data.html);
    return title ? { title, author: data.author_name ?? null, thumbnailUrl: data.thumbnail_url ?? null } : null;
  } catch {
    return null;
  }
}

/** Pulls a tweet's words out of X's embed HTML: the first <p>, without tags or photo links. */
export function tweetText(html = "") {
  const paragraph = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
  const text = paragraph
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/pic\.twitter\.com\/\S+/g, "");
  return decode(text).trim() || null;
}

// Every other site: read the Open Graph <meta> tags most pages include for link previews.
async function fromOpenGraph(target: string): Promise<Preview | null> {
  try {
    const res = await get(target);
    if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) return null;
    const html = (await res.text()).slice(0, 300_000);

    const tags = html.match(/<meta\s[^>]*>/gi) ?? [];
    const meta = (key: string) => {
      const tag = tags.find((t) => new RegExp(`(?:property|name)=["']${key}["']`, "i").test(t));
      return tag?.match(/content=["']([^"']*)["']/i)?.[1] ?? null;
    };

    const title = meta("og:title") ?? html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim();
    if (!title) return null;

    const image = meta("og:image");
    return {
      title: decode(title),
      author: meta("og:site_name") && decode(meta("og:site_name")!),
      thumbnailUrl: image && new URL(decode(image), target).href,
    };
  } catch {
    return null;
  }
}

function decode(text: string) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}