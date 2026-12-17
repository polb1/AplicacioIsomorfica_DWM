"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormField, FormMessage } from "@/components/FormField";
import { type ActionState, initialActionState } from "@/lib/validation";

type Props = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  disabled: boolean;
};

export function AssignSeatForm({ action, disabled }: Props) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const e = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  if (disabled) {
    return <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">All seats are in use. Free a seat or increase the seat count to assign more people.</p>;
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
        <FormField label="Name" name="name" errors={e.name} required placeholder="Jane Doe" />
        <FormField label="Email" name="email" type="email" errors={e.email} required placeholder="jane@company.com" />
        <button type="submit" disabled={pending} className="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60">
          {pending ? "Assigning…" : "Assign seat"}
        </button>
      </div>
      <FormMessage ok={state.ok} message={state.message} />
    </form>
  );
}
