import type { Metadata } from "next";
import Link from "next/link";
import { createLicenseAction } from "@/actions/license-actions";
import { Card, PageHeader } from "@/components/Card";
import { LicenseForm } from "@/components/LicenseForm";

export const metadata: Metadata = { title: "New license" };

export default function NewLicensePage() {
  return (
    <div className="max-w-3xl">
      <Link href="/licenses" className="text-sm text-slate-500 hover:text-slate-900">← Back to licenses</Link>
      <div className="mt-3"><PageHeader title="New license" description="Register a software license purchased by the organization." /></div>
      <Card>
        <LicenseForm action={createLicenseAction} submitLabel="Create license" />
      </Card>
    </div>
  );
}
