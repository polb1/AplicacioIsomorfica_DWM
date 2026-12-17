"use client";

import { useActionState } from "react";
import { FormField, FormMessage } from "@/components/FormField";
import { type ActionState, initialActionState } from "@/lib/validation";
import type { LicenseInput } from "@/types";

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaults?: LicenseInput;
  submitLabel: string;
};

export function LicenseForm({ action, defaults, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Product" name="product" defaultValue={defaults?.product} errors={e.product} required placeholder="Microsoft 365 Business" />
        <FormField label="Vendor" name="vendor" defaultValue={defaults?.vendor} errors={e.vendor} required placeholder="Microsoft" />
        <FormField label="License key" name="licenseKey" defaultValue={defaults?.licenseKey} errors={e.licenseKey} required className="sm:col-span-2" autoComplete="off" />
        <FormField label="Seats" name="seats" type="number" min={1} defaultValue={defaults?.seats ?? 1} errors={e.seats} required />
        <FormField label="Yearly cost (€)" name="cost" type="number" min={0} step="0.01" defaultValue={defaults?.cost ?? 0} errors={e.cost} required />
        <FormField label="Purchase date" name="purchaseDate" type="date" defaultValue={defaults?.purchaseDate} errors={e.purchaseDate} required />
        <FormField label="Expiry date" name="expiryDate" type="date" defaultValue={defaults?.expiryDate} errors={e.expiryDate} required />
      </div>
      <FormMessage ok={state.ok} message={state.message} />
      <button type="submit" disabled={pending} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60">
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
