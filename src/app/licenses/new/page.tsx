import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createLicenseAction } from "@/actions/license-actions";
import { Card, PageHeader } from "@/components/Card";
import { LicenseForm } from "@/components/LicenseForm";

export const metadata: Metadata = { title: "New license" };

export default function NewLicensePage() {
  return (
    <div className="max-w-3xl">
      <Link href="/licenses" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100"><ArrowLeft className="h-4 w-4" /> Licenses</Link>
      <div className="mt-4"><PageHeader title="New license" description="Register a software license purchased by the organization." /></div>
      <Card>
        <LicenseForm action={createLicenseAction} submitLabel="Create license" />
      </Card>
    </div>
  );
}
