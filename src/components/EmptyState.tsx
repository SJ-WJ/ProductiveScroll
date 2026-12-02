import type { ReactNode } from "react";

type EmptyStateProps = { icon: ReactNode; title: string; text: string; children?: ReactNode; tip?: string };

export default function EmptyState({ icon, title, text, children, tip }: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-20 text-center">
      <span className="text-muted">{icon}</span>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-[13px] text-muted">{text}</p>
      {children && <div className="mt-2 flex gap-2">{children}</div>}
      {tip && <p className="mt-2 text-xs text-muted">{tip}</p>}
    </div>
  );
}