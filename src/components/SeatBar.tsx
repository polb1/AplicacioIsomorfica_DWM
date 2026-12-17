export function ProgressBar({ value, max, className = "h-1.5" }: { value: number; max: number; className?: string }) {
  const pct = max === 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  const color = pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-amber-500" : "bg-indigo-500";
  return (
    <div className={`w-full overflow-hidden rounded-full bg-zinc-800 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function SeatBar({ used, total }: { used: number; total: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-20"><ProgressBar value={used} max={total} /></div>
      <span className="text-xs tabular-nums text-zinc-400">{used}/{total}</span>
    </div>
  );
}
