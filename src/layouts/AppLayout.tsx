import { Link, NavLink, Outlet } from "react-router";
import Logo from "../components/Logo";
import AccountMenu from "../components/AccountMenu";
import { BoardsIcon, FeedIcon, PlusIcon, SearchIcon, TagsIcon } from "../components/icons";
import { useBoards } from "../lib/useBoards";

const navLink = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
    isActive ? "bg-[#eeeffe] font-medium text-zinc-900" : "text-zinc-600 hover:bg-stone-100"
  }`;

export default function AppLayout() {
  const boards = useBoards();

  return (
    <div className="flex min-h-screen bg-paper text-zinc-900">
      <aside className="hidden w-[221px] shrink-0 flex-col gap-6 border-r border-stone-200 px-4 py-6 md:flex">
        <div className="px-2">
          <Logo />
        </div>

        <nav aria-label="Main" className="flex flex-col gap-0.5">
          <NavLink to="/" end className={navLink}><FeedIcon /> Feed</NavLink>
          <NavLink to="/boards" end className={navLink}><BoardsIcon /> Boards</NavLink>
          <NavLink to="/tags" className={navLink}><TagsIcon /> Tags</NavLink>
        </nav>

        <div className="flex flex-col gap-1">
          <span className="px-3 text-xs font-medium text-muted">Boards</span>
          {boards.map((board) => (
            <Link key={board.id} to={`/boards/${board.id}`} className="truncate rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-stone-100">
              {board.name}
            </Link>
          ))}
          <button
            type="button"
            className="mt-1 flex items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-600 hover:bg-stone-100"
          >
            <PlusIcon size={16} /> New board
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-8 pt-6">
          <label className="flex h-11 max-w-[592px] flex-1 items-center gap-2.5 rounded-full bg-[#efeeea] px-4 text-muted">
            <SearchIcon />
            <span className="sr-only">Search</span>
            <input type="search" placeholder="Search captures, boards, notes" className="min-w-0 flex-1 bg-transparent text-sm text-zinc-900 outline-none" />
          </label>
          <button
            type="button"
            className="ml-auto flex h-11 items-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <PlusIcon size={16} /> Capture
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