"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { maskLicenseKey } from "@/lib/license-status";

const iconButton = "grid h-7 w-7 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100";

export function LicenseKey({ value }: { value: string }) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 py-1 pl-3 pr-1">
      <code className="flex-1 truncate font-mono text-sm text-zinc-200">{visible ? value : maskLicenseKey(value)}</code>
      <button type="button" onClick={() => setVisible((v) => !v)} className={iconButton} aria-label={visible ? "Hide key" : "Show key"} title={visible ? "Hide" : "Show"}>
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
      <button type="button" onClick={copy} className={iconButton} aria-label="Copy key" title="Copy">
        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
