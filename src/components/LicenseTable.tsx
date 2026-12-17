"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { daysUntilExpiry, getLicenseStatus } from "@/lib/license-status";
import { SeatBar } from "@/components/SeatBar";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/components/format";
import type { License, LicenseStatus } from "@/types";

type Filter = "all" | LicenseStatus;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "expiring", label: "Expiring soon" },
  { value: "expired", label: "Expired" },
];

/** `nowIso` comes from the server so the client computes identical statuses during hydration. */
export function LicenseTable({ licenses, nowIso }: { licenses: License[]; nowIso: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const now = useMemo(() => new Date(nowIso), [nowIso]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return licenses
      .map((l) => ({ license: l, status: getLicenseStatus(l.expiryDate, now) }))
      .filter(({ license, status }) =>
        (filter === "all" || status === filter) &&
        (q === "" || [license.product, license.vendor, ...license.assignees.map((a) => `${a.name} ${a.email}`)].some((s) => s.toLowerCase().includes(q))),
      );
  }, [licenses, query, filter, now]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search product, vendor or assignee…"
          aria-label="Search licenses"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-md px-3 py-1 text-sm font-medium ${filter === f.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-sm text-slate-500">{rows.length} of {licenses.length}</span>
      </div>

      {rows.length === 0 ? (
        <p className="p-10 text-center text-sm text-slate-500">No licenses match your filters.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Seats</th>
                <th className="px-4 py-3 font-medium">Expires</th>
                <th className="px-4 py-3 text-right font-medium">Yearly cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ license: l, status }) => {
                const days = daysUntilExpiry(l.expiryDate, now);
                return (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/licenses/${l.id}`} className="font-medium text-slate-900 hover:text-indigo-600">{l.product}</Link>
                      <p className="text-xs text-slate-500">{l.vendor}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={status} /></td>
                    <td className="px-4 py-3"><SeatBar used={l.assignees.length} total={l.seats} /></td>
                    <td className="px-4 py-3">
                      <p className="text-slate-900">{formatDate(l.expiryDate)}</p>
                      <p className="text-xs text-slate-500">{days < 0 ? `${-days} days ago` : days === 0 ? "today" : `in ${days} days`}</p>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-900">{formatCurrency(l.cost)}</td>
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
