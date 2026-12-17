import { STATUS_LABELS } from "@/lib/license-status";
import type { LicenseStatus } from "@/types";

const STYLES: Record<LicenseStatus, string> = {
  active: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  expiring: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  expired: "bg-red-500/10 text-red-400 ring-red-500/20",
};

export function StatusBadge({ status }: { status: LicenseStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STYLES[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {STATUS_LABELS[status]}
    </span>
  );
}
