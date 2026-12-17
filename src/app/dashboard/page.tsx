import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Card, PageHeader, Skeleton, StatCard } from "@/components/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/components/format";
import { daysUntilExpiry } from "@/lib/license-status";
import { getDashboardStats } from "@/services/license-service";
import type { License } from "@/types";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Renewals, seat usage and spend at a glance." />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}

async function DashboardContent() {
  await connection();
  const now = new Date();
  const stats = await getDashboardStats(now);
  const usage = stats.seatsTotal ? Math.round((stats.seatsUsed / stats.seatsTotal) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Licenses" value={String(stats.totalLicenses)} />
        <StatCard label="Expiring in 30 days" value={String(stats.expiringSoon.length)} tone={stats.expiringSoon.length ? "warning" : "default"} />
        <StatCard label="Seats in use" value={`${stats.seatsUsed} / ${stats.seatsTotal}`} hint={`${usage}% used · ${stats.seatsTotal - stats.seatsUsed} available`} />
        <StatCard label="Total yearly cost" value={formatCurrency(stats.totalYearlyCost)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Expiring soon" action={<Link href="/licenses" className="text-xs font-medium text-indigo-600 hover:underline">View all</Link>}>
          <LicenseList licenses={stats.expiringSoon} now={now} empty="Nothing expires in the next 30 days." />
        </Card>
        <Card title="Expired">
          <LicenseList licenses={stats.expired} now={now} empty="No expired licenses. 🎉" />
        </Card>
      </div>
    </div>
  );
}

function LicenseList({ licenses, now, empty }: { licenses: License[]; now: Date; empty: string }) {
  if (licenses.length === 0) return <p className="text-sm text-slate-500">{empty}</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {licenses.map((l) => {
        const days = daysUntilExpiry(l.expiryDate, now);
        return (
          <li key={l.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div>
              <Link href={`/licenses/${l.id}`} className="font-medium text-slate-900 hover:text-indigo-600">{l.product}</Link>
              <p className="text-xs text-slate-500">{l.vendor} · {formatDate(l.expiryDate)} · {days < 0 ? `${-days} days ago` : `in ${days} days`}</p>
            </div>
            <StatusBadge status={days < 0 ? "expired" : "expiring"} />
          </li>
        );
      })}
    </ul>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
    </div>
  );
}
