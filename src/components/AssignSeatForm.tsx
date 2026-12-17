"use client";

import { useActionState, useEffect, useRef } from "react";
import { UserPlus } from "lucide-react";
import { buttonPrimary } from "@/components/Card";
import { FormMessage } from "@/components/FormField";
import { type ActionState, initialActionState } from "@/lib/validation";

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  disabled: boolean;
};

const inputClass =
  "min-w-0 flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 aria-[invalid=true]:border-red-500/60";

export function AssignSeatForm({ action, disabled }: Props) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  if (disabled) {
    return (
      <p className="rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-400">
        All seats are in use. Free a seat or increase the seat count to assign more people.
      </p>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input name="name" aria-label="Name" placeholder="Full name" required aria-invalid={Boolean(e.name)} className={inputClass} />
        <input name="email" type="email" aria-label="Email" placeholder="name@company.com" required aria-invalid={Boolean(e.email)} className={inputClass} />
        <button type="submit" disabled={pending} className={buttonPrimary}>
          <UserPlus className="h-4 w-4" />
          {pending ? "Assigning…" : "Assign"}
        </button>
      </div>
      {(e.name || e.email) && <p className="text-xs text-red-400">{e.name?.[0] ?? e.email?.[0]}</p>}
      <FormMessage ok={state.ok} message={state.message} />
    </form>
  );
}
