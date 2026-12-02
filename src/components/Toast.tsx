import { useEffect } from "react";
import { Link } from "react-router";
import type { Toast as ToastData } from "../lib/AppContext";
import { CheckIcon } from "./icons";

type ToastProps = { toast: ToastData; onDone: () => void };

export default function Toast({ toast, onDone }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-70 flex -translate-x-1/2 items-center gap-3 rounded-full bg-zinc-900 px-5 py-3 text-[13px] text-white shadow-lg">
      <CheckIcon />
      {toast.text}
      {toast.link && (
        <Link to={toast.link.to} onClick={onDone} className="ml-2 font-semibold text-indigo-300 hover:text-indigo-200">
          {toast.link.label}
        </Link>
      )}
    </div>
  );
}