import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AlertTriangle, CalendarClock, CalendarCheck, Euro, KeyRound, Users } from "lucide-react";
import { Card, EmptyState, PageHeader, StatCard } from "@/components/Card";
import { ProgressBar } from "@/components/SeatBar";
import { DashboardSkeleton } from "@/components/Skeletons";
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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={KeyRound} label="Total licenses" value={String(stats.totalLicenses)} hint={stats.expired.length ? `${stats.expired.length} expired` : "None expired"} />
        <StatCard icon={Users} label="Seats used" value={`${stats.seatsUsed}/${stats.seatsTotal}`} hint={`${usage}% used · ${stats.seatsTotal - stats.seatsUsed} available`}>
          <ProgressBar value={stats.seatsUsed} max={stats.seatsTotal} className="h-2" />
        </StatCard>
        <StatCard icon={CalendarClock} label="Expiring in 30 days" value={String(stats.expiringSoon.length)} tone={stats.expiringSoon.length ? "warning" : "default"} hint="Renew before they lapse" />
        <StatCard icon={Euro} label="Yearly cost" value={formatCurrency(stats.totalYearlyCost)} hint="Across all licenses" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Expiring soon" padded={false} className="lg:col-span-2" action={<Link href="/licenses" className="text-xs font-medium text-indigo-400 hover:text-indigo-300">View all</Link>}>
          {stats.expiringSoon.length === 0
            ? <EmptyState icon={CalendarCheck} title="All clear" text="Nothing expires in the next 30 days." />
            : <ExpiryList licenses={stats.expiringSoon} now={now} />}
        </Card>
        <Card title="Expired" padded={false}>
          {stats.expired.length === 0
            ? <EmptyState icon={CalendarCheck} title="No expired licenses" />
            : <ExpiryList licenses={stats.expired} now={now} />}
        </Card>
      </div>
    </div>
  );
}

function ExpiryList({ licenses, now }: { licenses: License[]; now: Date }) {
  // listLicenses already returns them ordered by expiry date
  return (
    <ul className="divide-y divide-zinc-800/60">
      {licenses.map((l) => {
        const days = daysUntilExpiry(l.expiryDate, now);
        const expired = days < 0;
        return (
          <li key={l.id}>
            <Link href={`/licenses/${l.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-zinc-800/40">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${expired ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"}`}>
                  {expired ? <AlertTriangle className="h-4 w-4" /> : <CalendarClock className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-100">{l.product}</p>
                  <p className="text-xs text-zinc-500">{l.vendor} · {formatDate(l.expiryDate)}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden text-xs tabular-nums text-zinc-400 sm:inline">{expired ? `${-days}d ago` : days === 0 ? "today" : `${days}d left`}</span>
                <StatusBadge status={expired ? "expired" : "expiring"} />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
