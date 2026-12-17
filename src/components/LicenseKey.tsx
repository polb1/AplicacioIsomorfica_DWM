"use client";

import { useState } from "react";
import { maskLicenseKey } from "@/lib/license-status";

export function LicenseKey({ value }: { value: string }) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="rounded-md bg-slate-100 px-2 py-1 font-mono text-sm text-slate-800">
        {visible ? value : maskLicenseKey(value)}
      </code>
      <button type="button" onClick={() => setVisible((v) => !v)} className="text-xs font-medium text-indigo-600 hover:underline">
        {visible ? "Hide" : "Show"}
      </button>
      <button type="button" onClick={copy} className="text-xs font-medium text-slate-500 hover:underline">
        {copied ? "Copied!" : "Copy"}
      </button>
    </div>
  );
}
