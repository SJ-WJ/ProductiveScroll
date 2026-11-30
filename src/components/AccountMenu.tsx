import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";
import { LogOutIcon } from "./icons";

export default function AccountMenu() {
  const session = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const email = session?.user.email ?? "";
  const initial = email.charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Account"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d6d3ce] text-sm font-semibold text-zinc-700"
      >
        {initial}
      </button>

      {open && (
        <div role="menu" className="absolute top-13 right-0 z-10 w-70 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_12px_32px_rgba(24,24,27,0.16)]">
          <div className="flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d6d3ce] text-sm font-semibold text-zinc-700">
              {initial}
            </span>
            <span className="min-w-0 truncate text-sm font-semibold">{email}</span>
          </div>
          <div className="border-t border-stone-100 p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => supabase.auth.signOut()}
              className="flex w-full items-center gap-2.5 rounded-field p-2.5 text-left text-sm hover:bg-stone-100"
            >
              <LogOutIcon />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}