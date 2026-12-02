import { useState } from "react";
import { Link } from "react-router";
import { isNew, kindOf, type Capture } from "../lib/feed";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import AddToBoard from "./AddToBoard";
import { CheckIcon, LinkIcon } from "./icons";

type CaptureCardProps = {
  capture: Capture;
  to: string; // where clicking the card goes (the detail panel)
  selected: boolean;
  selecting: boolean; // true while any card is ticked: clicks then tick instead of open
  onToggleSelect: () => void;
};

export default function CaptureCard({ capture, to, selected, selecting, onToggleSelect }: CaptureCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = imageFailed ? null : capture.thumbnail_url;
  const host = hostOf(capture.url);
  const label = capture.source === "web" ? host : SOURCE_LABELS[capture.source];
  const isMedia = kindOf(capture.source) === "video" || kindOf(capture.source) === "image";

  let card;
  if (image && isMedia) {
    // Videos and images: just the picture, with the details on hover
    card = (
      <div className="relative overflow-hidden rounded-tile bg-zinc-200">
        <img src={image} alt="" loading="lazy" onError={() => setImageFailed(true)} className="w-full" />
        <div className="absolute inset-0 flex flex-col justify-end gap-1.5 bg-linear-to-t from-black/70 via-black/10 to-transparent p-3 text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
          <span className="w-fit rounded-full bg-white/90 px-2.5 py-1 text-2xs font-medium text-zinc-900">{label}</span>
          {capture.title && <p className="line-clamp-2 text-[13px] font-semibold">{capture.title}</p>}
          {capture.author && <p className="truncate text-xs text-white/80">{capture.author}</p>}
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
    <div className="group relative">
      <Link
        to={to}
        onClick={(e) => {
          if (!selecting) return;
          e.preventDefault();
          onToggleSelect();
        }}
        className={`block rounded-tile focus-visible:outline-2 focus-visible:outline-indigo-600 ${selected ? "outline-2 outline-offset-2 outline-indigo-600" : ""}`}
      >
        {card}
      </Link>

      <button
        type="button"
        aria-label={`Select ${capture.title ?? host}`}
        aria-pressed={selected}
        onClick={onToggleSelect}
        className={`absolute top-3 left-3 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow ${selected ? "bg-indigo-600 text-white" : "bg-white/80"} ${selecting ? "" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"}`}
      >
        {selected && <CheckIcon />}
      </button>

      {!selecting && (
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 focus-within:opacity-100 has-aria-expanded:opacity-100">
          <AddToBoard captures={[capture]} variant="card" />
        </div>
      )}

      {isNew(capture) && (
        <span className="pointer-events-none absolute top-3 right-3 h-3 w-3 rounded-full border-2 border-white bg-indigo-600 group-hover:hidden">
          <span className="sr-only">New</span>
        </span>
      )}
    </div>
  );
}
