import type { ReactNode } from "react";
import Logo from "./Logo";

export const labelClass = "text-[13px] font-medium";
export const inputClass = "h-11 rounded-field border border-zinc-300 bg-white px-3.5 text-sm focus:border-indigo-600 focus:outline-none";
export const linkClass = "font-medium text-indigo-600 hover:text-indigo-800";
export const buttonClass = "h-12 rounded-full bg-indigo-600 text-[15px] font-semibold text-white hover:bg-indigo-700 disabled:opacity-60";

type AuthCardProps = { title: string; subtitle: string; children: ReactNode };

export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-6 text-zinc-900">
      <div className="flex w-full max-w-95 flex-col gap-8">
        <Logo />
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}