import { useState } from "react";
import { Link } from "react-router";
import BoardCard from "../components/BoardCard";
import EmptyState from "../components/EmptyState";
import { BoardsEmptyIcon } from "../components/icons";
import { useApp } from "../lib/AppContext";
import { BOARD_SORTS, sortBoards, type BoardSort } from "../lib/board";

const newBoardButton = "h-10 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700";

export default function BoardsPage() {
  const { boards, openNewBoard } = useApp();
  const [sort, setSort] = useState<BoardSort>("edited");

  if (!boards) return null;

  if (boards.length === 0) {
    return (
      <EmptyState
        icon={<BoardsEmptyIcon />}
        title="No boards yet"
        text="A board groups saves around one idea. Open it to arrange your saves, connect them with arrows and add notes."
        tip="Tip: hover any save in your library and click Add to board."
      >
        <button type="button" onClick={() => openNewBoard()} className={newBoardButton}>+ New board</button>
        <Link to="/" className="flex h-10 items-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium hover:bg-zinc-50">
          Go to your library
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Boards</h1>
        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="text-[13px] text-muted">Sort</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as BoardSort)} className="h-10 rounded-full border border-zinc-200 bg-white px-3.5 text-[13px]">
            {Object.entries(BOARD_SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="button" onClick={() => openNewBoard()} className={newBoardButton}>+ New board</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortBoards(boards, sort).map((board) => <BoardCard key={board.id} board={board} />)}
      </div>
    </div>
  );
}