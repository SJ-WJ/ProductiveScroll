import { kindOf } from "../lib/feed";
import { hostOf, SOURCE_LABELS } from "../lib/parseLink";
import { useCaptureById } from "./capturesContext";

export default function CanvasCard({ captureId }: { captureId: string }) {
  const capture = useCaptureById(captureId);
  const card = "flex h-full w-full flex-col gap-2 overflow-hidden rounded-[14px] border border-zinc-200 bg-white p-2 text-zinc-900 shadow-sm";

  if (!capture) {
    return <div className={`${card} items-center justify-center text-xs text-muted`}>This capture was deleted</div>;
  }

  const host = hostOf(capture.url);
  const label = capture.source === "web" ? host : SOURCE_LABELS[capture.source];

  if (capture.thumbnail_url) {
    return (
      <div className={card}>
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-field bg-zinc-200">
          <img src={capture.thumbnail_url} alt="" draggable={false} className="h-full w-full object-cover" />
          {kindOf(capture.source) !== "article" && (
            <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium">{label}</span>
          )}
        </div>
        <p className="line-clamp-2 shrink-0 px-1 pb-1 text-[13px] leading-snug">{capture.title ?? host}</p>
      </div>
    );
  }

  return (
    <div className={`${card} p-4`}>
      <p className="truncate text-2xs text-muted">{label}</p>
      {capture.title
        ? <p className="line-clamp-5 text-[15px] leading-snug">{capture.title}</p>
        : <p className="text-xs text-muted">Preview unavailable</p>}
    </div>
  );
}