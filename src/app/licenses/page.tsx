import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHeader, Skeleton } from "@/components/Card";
import { LicenseTable } from "@/components/LicenseTable";
import { listLicenses } from "@/services/license-service";

export const metadata: Metadata = { title: "Licenses" };

export default function LicensesPage() {
  return (
    <>
      <PageHeader
        title="Licenses"
        description="Every software license in the organization."
        action={<Link href="/licenses/new" className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">+ New license</Link>}
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <LicensesContent />
      </Suspense>
    </>
  );
}

async function LicensesContent() {
  await connection();
  const licenses = await listLicenses();
  return <LicenseTable licenses={licenses} nowIso={new Date().toISOString()} />;
}
