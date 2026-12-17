"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { EmptyState } from "@/components/Card";
import { SeatBar } from "@/components/SeatBar";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/components/format";
import { daysUntilExpiry, getLicenseStatus } from "@/lib/license-status";
import type { License, LicenseStatus } from "@/types";

type Filter = "all" | LicenseStatus;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "expiring", label: "Expiring soon" },
  { value: "expired", label: "Expired" },
];

function relative(days: number): string {
  if (days < 0) return `${-days} days ago`;
  if (days === 0) return "today";
  return `in ${days} days`;
}

/** `nowIso` comes from the server so the client computes identical statuses during hydration. */
export function LicenseTable({ licenses, nowIso }: { licenses: License[]; nowIso: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const now = useMemo(() => new Date(nowIso), [nowIso]);

  const withStatus = useMemo(
    () => licenses.map((l) => ({ license: l, status: getLicenseStatus(l.expiryDate, now) })),
    [licenses, now],
  );

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: withStatus.length, active: 0, expiring: 0, expired: 0 };
    for (const { status } of withStatus) c[status] += 1;
    return c;
  }, [withStatus]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return withStatus.filter(({ license, status }) =>
      (filter === "all" || status === filter) &&
      (q === "" || [license.product, license.vendor, ...license.assignees.map((a) => `${a.name} ${a.email}`)].some((s) => s.toLowerCase().includes(q))),
    );
  }, [withStatus, query, filter]);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
      <div className="flex flex-col gap-3 border-b border-zinc-800 p-4 md:flex-row md:items-center md:justify-between">
        <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto">
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.value)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {f.label}
                <span className={`rounded px-1.5 text-xs tabular-nums ${active ? "bg-indigo-500/20 text-indigo-300" : "bg-zinc-800 text-zinc-500"}`}>{counts[f.value]}</span>
              </button>
            );
          })}
        </div>
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search product, vendor, person…"
            aria-label="Search licenses"
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={SearchX} title="No licenses found" text="Try another search term or status filter." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs font-medium text-zinc-500">
              <tr className="border-b border-zinc-800">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 text-right font-medium">Yearly cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {rows.map(({ license: l, status }) => {
                const days = daysUntilExpiry(l.expiryDate, now);
                return (
                  <tr key={l.id} className="group relative transition-colors hover:bg-zinc-800/40">
                    <td className="px-4 py-3.5">
                      <Link href={`/licenses/${l.id}`} className="font-medium text-zinc-100 after:absolute after:inset-0 group-hover:text-indigo-300">{l.product}</Link>
                      <p className="text-xs text-zinc-500">{l.vendor}</p>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={status} /></td>
                    <td className="px-4 py-3.5"><SeatBar used={l.assignees.length} total={l.seats} /></td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <p className="text-zinc-200">{formatDate(l.expiryDate)}</p>
                      <p className={`text-xs ${status === "expired" ? "text-red-400" : status === "expiring" ? "text-amber-400" : "text-zinc-500"}`}>{relative(days)}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-zinc-200">{formatCurrency(l.cost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
