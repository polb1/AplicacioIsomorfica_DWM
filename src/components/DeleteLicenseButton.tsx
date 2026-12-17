"use client";

import { useState, useTransition } from "react";

export function DeleteLicenseButton({ action }: { action: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="rounded-md border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50">
        Delete license
      </button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-slate-600">Delete permanently?</span>
      <button type="button" disabled={pending} onClick={() => startTransition(() => action())} className="rounded-md bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60">
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100">
        Cancel
      </button>
    </div>
  );
}
