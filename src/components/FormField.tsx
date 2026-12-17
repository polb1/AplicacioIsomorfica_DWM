import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; errors?: string[] };

export function FormField({ label, name, errors, className = "", ...rest }: Props) {
  const invalid = Boolean(errors?.length);
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        name={name}
        aria-invalid={invalid}
        className={`mt-1 block w-full rounded-md border px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 ${
          invalid ? "border-rose-400 focus:ring-rose-200" : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-100"
        }`}
        {...rest}
      />
      {invalid && <span className="mt-1 block text-xs text-rose-600">{errors?.[0]}</span>}
    </label>
  );
}

export function FormMessage({ ok, message }: { ok: boolean; message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className={`rounded-md px-3 py-2 text-sm ${ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
      {message}
    </p>
  );
}
