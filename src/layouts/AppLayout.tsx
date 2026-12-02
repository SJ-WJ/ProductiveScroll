import { NavLink, Outlet } from "react-router";
import AccountMenu from "../components/AccountMenu";
import Logo from "../components/Logo";
import { BoardsIcon, FeedIcon, PlusIcon, SearchIcon, TagsIcon } from "../components/icons";
import { useApp } from "../lib/AppContext";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm ${isActive ? "bg-[#eeeffe] font-medium text-indigo-700" : "text-zinc-600 hover:bg-zinc-50"}`;

const boardLink = ({ isActive }: { isActive: boolean }) =>
  `truncate rounded-md px-3 py-1.5 text-sm ${isActive ? "bg-[#eeeffe] text-indigo-700" : "text-zinc-600 hover:bg-zinc-50"}`;

/** The sidebar and top bar around the feed, Boards and Tags pages. */
export default function AppLayout() {
  const { boards, openCapture, openNewBoard, openSearch } = useApp();

  return (
    <div className="flex min-h-screen bg-paper text-zinc-900">
      <nav aria-label="Main" className="hidden w-60 shrink-0 flex-col gap-1 border-r border-zinc-200 bg-white p-4 md:flex">
        <div className="mb-5 px-3">
          <Logo />
        </div>
        <NavLink to="/" end className={navLink}><FeedIcon /> Feed</NavLink>
        <NavLink to="/boards" end className={navLink}><BoardsIcon /> Boards</NavLink>
        <NavLink to="/tags" className={navLink}><TagsIcon /> Tags</NavLink>

        <p className="mt-6 mb-1 px-3 text-2xs font-semibold tracking-wide text-muted uppercase">Boards</p>
        {boards?.map((board) => (
          <NavLink key={board.id} to={`/boards/${board.id}`} className={boardLink}>{board.name}</NavLink>
        ))}
        <button type="button" onClick={() => openNewBoard()} className="mt-1 flex items-center gap-2 rounded-md border border-dashed border-zinc-300 px-3 py-1.5 text-sm text-muted hover:bg-zinc-50">
          <PlusIcon /> New board
        </button>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 px-8 py-4">
          <button type="button" onClick={openSearch} className="flex h-10 flex-1 items-center gap-2 rounded-full bg-[#efeeea] px-4 text-left text-sm text-muted hover:bg-[#e8e7e2]">
            <SearchIcon />
            <span className="flex-1">Search captures, boards, notes</span>
            <kbd className="hidden rounded-md border border-zinc-300 px-1.5 py-0.5 text-2xs sm:block">⌘K</kbd>
          </button>
          <button type="button" onClick={openCapture} className="flex h-10 items-center gap-1.5 rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">
            <PlusIcon /> Capture
          </button>
          <AccountMenu />
        </header>

        <main className="flex-1 px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}