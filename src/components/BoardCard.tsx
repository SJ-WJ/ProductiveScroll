import { Link } from "react-router";
import type { Board } from "../lib/board";
import { timeAgo } from "../lib/timeAgo";

// Where the first three captures sit in the preview
const SPOTS = [
  "left-[8%] top-[14%] h-[46%] w-[26%]",
  "left-[40%] top-[30%] h-[42%] w-[28%]",
  "right-[7%] top-[12%] h-[36%] w-[22%]",
];

export default function BoardCard({ board }: { board: Board }) {
  const count = board.captures.length;

  return (
    <Link to={`/boards/${board.id}`} className="group flex flex-col gap-2.5">
      {count > 0 ? (
        <div className="relative h-50 overflow-hidden rounded-tile bg-[#f1f0ec] transition group-hover:bg-[#ebe9e3]">
          {board.captures.slice(0, 3).map((capture, i) => (
            <div key={capture.id} className={`absolute overflow-hidden rounded-lg bg-[#e3dccd] shadow-sm ${SPOTS[i]}`}>
              {capture.thumbnail_url
                ? <img src={capture.thumbnail_url} alt="" className="h-full w-full object-cover" />
                : <p className="line-clamp-6 p-1.5 text-[9px] leading-tight text-zinc-700">{capture.title}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-50 flex-col items-center justify-center gap-1.5 rounded-tile border border-dashed border-zinc-300 px-10 text-center transition group-hover:bg-zinc-50">
          <p className="text-sm font-medium">Empty board</p>
          <p className="text-xs text-muted">Open it and drag saves in from the feed tray.</p>
        </div>
      )}
      <div>
        <p className="text-sm font-semibold">{board.name}</p>
        <p className="text-xs text-muted">
          {count} {count === 1 ? "item" : "items"} · {count ? "edited" : "created"} {timeAgo(board.updated_at)}
        </p>
      </div>
    </Link>
  );
}