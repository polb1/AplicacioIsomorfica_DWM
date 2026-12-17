"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";

export function DeleteLicenseButton({ action }: { action: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-2 rounded-md border border-zinc-800 px-3 py-1.5 text-sm font-medium text-zinc-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400">
        <Trash2 className="h-4 w-4" /> Delete
      </button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-zinc-400">Delete permanently?</span>
      <button type="button" disabled={pending} onClick={() => startTransition(() => action())} className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-400 disabled:opacity-50">
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="rounded-md px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800">
        Cancel
      </button>
    </div>
  );
}
