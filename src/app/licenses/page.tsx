import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { KeyRound, Plus } from "lucide-react";
import { EmptyState, PageHeader, buttonPrimary } from "@/components/Card";
import { LicenseTable } from "@/components/LicenseTable";
import { TableSkeleton } from "@/components/Skeletons";
import { listLicenses } from "@/services/license-service";

export const metadata: Metadata = { title: "Licenses" };

export default function LicensesPage() {
  return (
    <>
      <PageHeader
        title="Licenses"
        description="Every software license in the organization."
        action={<Link href="/licenses/new" className={buttonPrimary}><Plus className="h-4 w-4" /> New license</Link>}
      />
      <Suspense fallback={<TableSkeleton />}>
        <LicensesContent />
      </Suspense>
    </>
  );
}

async function LicensesContent() {
  await connection();
  const licenses = await listLicenses();
  if (licenses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-800">
        <EmptyState
          icon={KeyRound}
          title="No licenses yet"
          text="Register your first software license to start tracking seats and renewals."
          action={<Link href="/licenses/new" className={buttonPrimary}><Plus className="h-4 w-4" /> New license</Link>}
        />
      </div>
    );
  }
  return <LicenseTable licenses={licenses} nowIso={new Date().toISOString()} />;
}
