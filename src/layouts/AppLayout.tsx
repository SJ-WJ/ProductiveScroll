import { useState } from "react";
import { NavLink, Outlet, useSearchParams } from "react-router";
import AccountMenu from "../components/AccountMenu";
import CaptureModal from "../components/CaptureModal";
import Logo from "../components/Logo";
import { BoardsIcon, FeedIcon, PlusIcon, SearchIcon, TagsIcon } from "../components/icons";
import { useBoards } from "../lib/useBoards";
import type { AppContext } from "../pages/FeedPage";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm ${isActive ? "bg-[#eeeffe] font-medium text-indigo-700" : "text-zinc-600 hover:bg-zinc-50"}`;

const boardLink = "truncate rounded-md px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-50";

export default function AppLayout() {
  const boards = useBoards();
  // The capture modal is open whenever the URL has ?capture=... (the extension will open /?capture=<link>)
  const [params, setParams] = useSearchParams();
  const captureUrl = params.get("capture");
  const [refreshKey, setRefreshKey] = useState(0); // bumped after a save so the feed reloads

  const openCapture = () => setParams((p) => { p.set("capture", ""); return p; });
  const closeCapture = () => setParams((p) => { p.delete("capture"); return p; });
  const context: AppContext = { refreshKey, openCapture };

  return (
    <div className="flex min-h-screen bg-paper text-zinc-900">
      <nav aria-label="Main" className="hidden w-60 shrink-0 flex-col gap-1 border-r border-zinc-200 bg-white p-4 md:flex">
        <div className="mb-5 px-3">
          <Logo />
        </div>
        <NavLink to="/" end className={navLink}><FeedIcon /> Feed</NavLink>
        <NavLink to="/boards" className={navLink}><BoardsIcon /> Boards</NavLink>
        <NavLink to="/tags" className={navLink}><TagsIcon /> Tags</NavLink>

        <p className="mt-6 mb-1 px-3 text-2xs font-semibold tracking-wide text-muted uppercase">Boards</p>
        {boards.map((board) => (
          <NavLink key={board.id} to={`/boards/${board.id}`} className={boardLink}>{board.name}</NavLink>
        ))}
        <button type="button" className="mt-1 flex items-center gap-2 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-sm text-muted hover:bg-zinc-50">
          <PlusIcon /> New board
        </button>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 px-8 py-4">
          <label className="flex h-10 flex-1 items-center gap-2 rounded-full bg-[#efeeea] px-4 text-muted">
            <SearchIcon />
            <input type="search" placeholder="Search captures, boards, notes" className="w-full bg-transparent text-sm text-zinc-900 focus:outline-none" />
          </label>
          <button type="button" onClick={openCapture} className="flex h-10 items-center gap-1.5 rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">
            <PlusIcon /> Capture
          </button>
          <AccountMenu />
        </header>

        <main className="flex-1 px-8 py-6">
          <Outlet context={context} />
        </main>
      </div>

      {captureUrl !== null && <CaptureModal initialUrl={captureUrl} onClose={closeCapture} onSaved={() => setRefreshKey((k) => k + 1)} />}
    </div>
  );
}