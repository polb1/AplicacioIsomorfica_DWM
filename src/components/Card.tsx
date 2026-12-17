import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Card({ title, action, children, className = "", padded = true }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={`rounded-xl border border-zinc-800 bg-zinc-900 ${className}`}>
      {title && (
        <header className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
          {action}
        </header>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

type Tone = "default" | "warning" | "danger";
const TONES: Record<Tone, string> = {
  default: "text-zinc-100",
  warning: "text-amber-400",
  danger: "text-red-400",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "default", children }: { label: string; value: string; hint?: string; icon: LucideIcon; tone?: Tone; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-zinc-400">{label}</p>
        <Icon className="h-4 w-4 text-zinc-500" />
      </div>
      <p className={`mt-3 text-4xl font-bold tabular-nums tracking-tight ${TONES[tone]}`}>{value}</p>
      {children && <div className="mt-3">{children}</div>}
      {hint && <p className="mt-2 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-100">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-zinc-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="grid h-10 w-10 place-items-center rounded-full border border-zinc-800 bg-zinc-950">
        <Icon className="h-5 w-5 text-zinc-500" />
      </span>
      <p className="mt-3 text-sm font-medium text-zinc-200">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-zinc-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = "h-32" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-zinc-900 ${className}`} />;
}

export const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:opacity-50";
export const buttonSecondary =
  "inline-flex items-center justify-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800";
