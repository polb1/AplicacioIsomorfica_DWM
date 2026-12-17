import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; errors?: string[] };

export function FormField({ label, name, errors, className = "", ...rest }: Props) {
  const invalid = Boolean(errors?.length);
  return (
    <label className={`block ${className}`}>
      <span className="text-xs font-medium text-zinc-400">{label}</span>
      <input
        name={name}
        aria-invalid={invalid}
        className={`mt-1.5 block w-full rounded-md border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:ring-2 ${
          invalid ? "border-red-500/60 focus:ring-red-500/30" : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500/30"
        }`}
        {...rest}
      />
      {invalid && <span className="mt-1 block text-xs text-red-400">{errors?.[0]}</span>}
    </label>
  );
}

export function FormMessage({ ok, message }: { ok: boolean; message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className={`rounded-md border px-3 py-2 text-sm ${ok ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" : "border-red-500/20 bg-red-500/10 text-red-400"}`}>
      {message}
    </p>
  );
}
