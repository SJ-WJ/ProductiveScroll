import { useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { useDismiss } from "../lib/useDismiss";
import { useSession } from "../lib/useSession";
import { LogOutIcon } from "./icons";

export default function AccountMenu() {
  const email = useSession()?.user.email ?? "";
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useDismiss(menuRef, open, () => setOpen(false));

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Account"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white uppercase"
      >
        {email.charAt(0)}
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-11 z-10 w-56 rounded-field border border-zinc-200 bg-white p-1 shadow-lg">
          <p className="truncate px-3 py-2 text-[13px] text-muted">{email}</p>
          <button
            type="button"
            role="menuitem"
            onClick={() => supabase.auth.signOut()}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50"
          >
            <LogOutIcon />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}