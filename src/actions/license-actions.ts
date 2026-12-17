"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  LicenseNotFoundError,
  SeatAssignmentError,
  assignSeat,
  createLicense,
  deleteLicense,
  unassignSeat,
  updateLicense,
} from "@/services/license-service";
import {
  type ActionState,
  assigneeInputSchema,
  idSchema,
  licenseInputSchema,
} from "@/lib/validation";

function formToObject(formData: FormData): Record<string, FormDataEntryValue> {
  return Object.fromEntries(formData.entries());
}

function invalid(error: z.ZodError): ActionState {
  return {
    ok: false,
    message: "Please fix the highlighted fields.",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

function knownError(error: unknown): ActionState {
  if (error instanceof SeatAssignmentError || error instanceof LicenseNotFoundError) {
    return { ok: false, message: error.message };
  }
  throw error;
}

function revalidateAll(id?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/licenses");
  if (id) revalidatePath(`/licenses/${id}`);
}

export async function createLicenseAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = licenseInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const license = await createLicense(parsed.data);
  revalidateAll();
  redirect(`/licenses/${license.id}`);
}

export async function updateLicenseAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const licenseId = idSchema.parse(id);
  const parsed = licenseInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  try {
    await updateLicense(licenseId, parsed.data);
  } catch (error) {
    return knownError(error);
  }
  revalidateAll(licenseId);
  return { ok: true, message: "License updated." };
}

export async function deleteLicenseAction(id: string): Promise<void> {
  const licenseId = idSchema.parse(id);
  await deleteLicense(licenseId);
  revalidateAll(licenseId);
  redirect("/licenses");
}

export async function assignSeatAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const licenseId = idSchema.parse(id);
  const parsed = assigneeInputSchema.safeParse(formToObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  try {
    await assignSeat(licenseId, parsed.data);
  } catch (error) {
    return knownError(error);
  }
  revalidateAll(licenseId);
  return { ok: true, message: `Seat assigned to ${parsed.data.name}.` };
}

export async function unassignSeatAction(id: string, assigneeId: string): Promise<void> {
  const licenseId = idSchema.parse(id);
  const parsedAssignee = idSchema.parse(assigneeId);
  await unassignSeat(licenseId, parsedAssignee);
  revalidateAll(licenseId);
}
