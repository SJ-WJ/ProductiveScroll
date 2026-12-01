import { useState } from "react";
import { Link } from "react-router";
import { isNew, kindOf, type Capture } from "../lib/feed";
import { SOURCE_LABELS } from "../lib/parseLink";
import { LinkIcon } from "./icons";

type CaptureCardProps = { capture: Capture; to: string };

export default function CaptureCard({ capture, to }: CaptureCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? null : capture.thumbnail_url;
  const host = new URL(capture.url).hostname.replace(/^www\./, "");
  const label = capture.source === "web" ? host : SOURCE_LABELS[capture.source];
  const isMedia = kindOf(capture.source) === "video" || kindOf(capture.source) === "image";

  let card;
  if (image && isMedia) {
    // Videos and images: just the picture, with the details on hover
    card = (
      <div className="relative overflow-hidden rounded-tile bg-zinc-200">
        <img src={image} alt="" loading="lazy" onError={() => setImageFailed(true)} className="w-full" />
        <div className="absolute inset-0 flex flex-col justify-between bg-linear-to-t from-black/70 via-black/10 to-transparent p-3 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="w-fit rounded-full bg-white/90 px-2.5 py-1 text-2xs font-medium">{label}</span>
          <div className="text-white">
            {capture.title && <p className="line-clamp-2 text-[13px] font-semibold">{capture.title}</p>}
            {capture.author && <p className="truncate text-xs text-white/80">{capture.author}</p>}
          </div>
        </div>
      </div>
    );
  } else if (image) {
    // Articles: picture on top, site and title below
    card = (
      <div className="overflow-hidden rounded-tile border border-zinc-200 bg-white">
        <img src={image} alt="" loading="lazy" onError={() => setImageFailed(true)} className="max-h-60 w-full object-cover" />
        <div className="flex flex-col gap-1.5 p-4">
          <p className="truncate text-xs text-muted">{label}</p>
          {capture.title && <p className="text-[15px] leading-snug font-semibold">{capture.title}</p>}
        </div>
      </div>
    );
  } else if (capture.title) {
    // Posts and threads: the words are the content
    card = (
      <div className="flex flex-col gap-3 rounded-tile border border-zinc-200 bg-white p-5">
        <p className="truncate text-xs text-muted">{label}</p>
        <p className="text-[17px] leading-snug">{capture.title}</p>
        {capture.author && <p className="truncate text-xs text-muted">{capture.author}</p>}
      </div>
    );
  } else {
    // No title and no picture (US-04 fallback)
    card = (
      <div className="flex flex-col gap-2 rounded-tile border border-dashed border-zinc-300 bg-[#f3f2ee] p-5 text-muted">
        <LinkIcon />
        <p className="truncate text-sm font-semibold text-zinc-900">{host}</p>
        <p className="text-xs">Preview unavailable</p>
        <span className="text-xs font-medium text-indigo-600 underline">Edit details</span>
      </div>
    );
  }

  return (
    <Link to={to} className="group relative block rounded-tile focus-visible:outline-2 focus-visible:outline-indigo-600">
      {card}
      {isNew(capture) && (
        <span className="absolute top-3 right-3 h-3 w-3 rounded-full border-2 border-white bg-indigo-600">
          <span className="sr-only">New</span>
        </span>
      )}
    </Link>
  );
}