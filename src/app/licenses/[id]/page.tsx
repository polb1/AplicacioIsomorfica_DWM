import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft, UserMinus, Users } from "lucide-react";
import {
  assignSeatAction,
  deleteLicenseAction,
  unassignSeatAction,
  updateLicenseAction,
} from "@/actions/license-actions";
import { AssignSeatForm } from "@/components/AssignSeatForm";
import { Card, EmptyState } from "@/components/Card";
import { DetailSkeleton } from "@/components/Skeletons";
import { DeleteLicenseButton } from "@/components/DeleteLicenseButton";
import { LicenseForm } from "@/components/LicenseForm";
import { LicenseKey } from "@/components/LicenseKey";
import { ProgressBar } from "@/components/SeatBar";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/components/format";
import { daysUntilExpiry, freeSeats, getLicenseStatus } from "@/lib/license-status";
import { getLicense } from "@/services/license-service";

export const metadata: Metadata = { title: "License detail" };

export default function LicenseDetailPage({ params }: PageProps<"/licenses/[id]">) {
  return (
    <>
      <Link href="/licenses" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100"><ArrowLeft className="h-4 w-4" /> Licenses</Link>
      <Suspense fallback={<DetailSkeleton />}>
        <LicenseDetail params={params} />
      </Suspense>
    </>
  );
}

async function LicenseDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const license = await getLicense(id);
  if (!license) notFound();

  const now = new Date();
  const status = getLicenseStatus(license.expiryDate, now);
  const days = daysUntilExpiry(license.expiryDate, now);
  const free = freeSeats(license);

  return (
    <div className="mt-4 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100">{license.product}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="mt-1.5 text-sm text-zinc-400">{license.vendor}</p>
        </div>
        <DeleteLicenseButton action={deleteLicenseAction.bind(null, license.id)} />
      </div>

      <dl className="grid gap-px overflow-hidden rounded-xl border border-zinc-800 bg-zinc-800 sm:grid-cols-2 lg:grid-cols-4">
        <Info label="License key"><LicenseKey value={license.licenseKey} /></Info>
        <Info label="Seats">
          <span className="text-lg font-semibold tabular-nums">{license.assignees.length}<span className="text-zinc-500">/{license.seats}</span></span>
          <div className="mt-2"><ProgressBar value={license.assignees.length} max={license.seats} /></div>
        </Info>
        <Info label="Expires">
          <span className="text-lg font-semibold">{formatDate(license.expiryDate)}</span>
          <span className={`block text-xs ${status === "expired" ? "text-red-400" : status === "expiring" ? "text-amber-400" : "text-zinc-500"}`}>
            {days < 0 ? `${-days} days ago` : days === 0 ? "today" : `in ${days} days`}
          </span>
        </Info>
        <Info label="Yearly cost"><span className="text-lg font-semibold tabular-nums">{formatCurrency(license.cost)}</span></Info>
      </dl>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Assigned people" action={<span className="text-xs tabular-nums text-zinc-500">{free} free</span>} padded={false} className="lg:col-span-3">
          {license.assignees.length === 0 ? (
            <EmptyState icon={Users} title="No one assigned yet" text="Assign a seat below to start tracking who uses this license." />
          ) : (
            <ul className="divide-y divide-zinc-800/60">
              {license.assignees.map((a) => (
                <li key={a.id} className="group flex items-center justify-between gap-4 px-5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-500/15 text-xs font-semibold text-indigo-300 ring-1 ring-indigo-500/20">
                      {a.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-100">{a.name}</p>
                      <p className="truncate text-xs text-zinc-500">{a.email}</p>
                    </div>
                  </div>
                  <form action={unassignSeatAction.bind(null, license.id, a.id)}>
                    <button type="submit" aria-label={`Unassign ${a.name}`} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-400">
                      <UserMinus className="h-3.5 w-3.5" /> Unassign
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-zinc-800 p-5">
            <AssignSeatForm action={assignSeatAction.bind(null, license.id)} disabled={free === 0} />
          </div>
        </Card>

        <Card title="Edit license" className="lg:col-span-2">
          <LicenseForm
            action={updateLicenseAction.bind(null, license.id)}
            submitLabel="Save changes"
            defaults={{
              product: license.product,
              vendor: license.vendor,
              licenseKey: license.licenseKey,
              seats: license.seats,
              purchaseDate: license.purchaseDate,
              expiryDate: license.expiryDate,
              cost: license.cost,
            }}
          />
        </Card>
      </div>
      <p className="text-xs text-zinc-600">Purchased {formatDate(license.purchaseDate)} · Last updated {formatDate(license.updatedAt)}</p>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-zinc-900 p-5">
      <dt className="text-xs font-medium text-zinc-500">{label}</dt>
      <dd className="mt-2 text-sm text-zinc-100">{children}</dd>
    </div>
  );
}
