export type Preview = { title: string; author: string | null; thumbnailUrl: string | null };

/** Asks our server function for a link's title and image. Null means "no preview" (US-04 fallback). */
export async function fetchPreview(url: string): Promise<Preview | null> {
  try {
    const res = await fetch(`/api/preview?url=${encodeURIComponent(url)}`);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}