import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  assignSeatAction,
  deleteLicenseAction,
  unassignSeatAction,
  updateLicenseAction,
} from "@/actions/license-actions";
import { AssignSeatForm } from "@/components/AssignSeatForm";
import { Card, Skeleton } from "@/components/Card";
import { DeleteLicenseButton } from "@/components/DeleteLicenseButton";
import { LicenseForm } from "@/components/LicenseForm";
import { LicenseKey } from "@/components/LicenseKey";
import { SeatBar } from "@/components/SeatBar";
import { StatusBadge } from "@/components/StatusBadge";
import { formatCurrency, formatDate } from "@/components/format";
import { daysUntilExpiry, freeSeats, getLicenseStatus } from "@/lib/license-status";
import { getLicense } from "@/services/license-service";

export const metadata: Metadata = { title: "License detail" };

export default function LicenseDetailPage({ params }: PageProps<"/licenses/[id]">) {
  return (
    <>
      <Link href="/licenses" className="text-sm text-slate-500 hover:text-slate-900">← Back to licenses</Link>
      <Suspense fallback={<Skeleton className="mt-4 h-96" />}>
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
    <div className="mt-3 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{license.product}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">{license.vendor}</p>
        </div>
        <DeleteLicenseButton action={deleteLicenseAction.bind(null, license.id)} />
      </div>

      <dl className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <Info label="License key"><LicenseKey value={license.licenseKey} /></Info>
        <Info label="Seats"><SeatBar used={license.assignees.length} total={license.seats} /></Info>
        <Info label="Expires">
          {formatDate(license.expiryDate)}
          <span className="block text-xs text-slate-500">{days < 0 ? `${-days} days ago` : days === 0 ? "today" : `in ${days} days`}</span>
        </Info>
        <Info label="Yearly cost">{formatCurrency(license.cost)}</Info>
      </dl>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title={`Assigned seats (${license.assignees.length}/${license.seats})`} className="lg:col-span-3">
          <div className="space-y-5">
            {license.assignees.length === 0 ? (
              <p className="text-sm text-slate-500">No one is using this license yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {license.assignees.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                        {a.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{a.name}</p>
                        <p className="text-xs text-slate-500">{a.email}</p>
                      </div>
                    </div>
                    <form action={unassignSeatAction.bind(null, license.id, a.id)}>
                      <button type="submit" className="text-xs font-medium text-rose-600 hover:underline">Unassign</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <div className="border-t border-slate-100 pt-5">
              <AssignSeatForm action={assignSeatAction.bind(null, license.id)} disabled={free === 0} />
            </div>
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
      <p className="text-xs text-slate-400">Purchased {formatDate(license.purchaseDate)} · Last updated {formatDate(license.updatedAt)}</p>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1.5 text-sm text-slate-900">{children}</dd>
    </div>
  );
}
