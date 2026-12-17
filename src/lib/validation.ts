import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD");

export const licenseInputSchema = z
  .object({
    product: z.string().trim().min(1, "Product is required").max(100),
    vendor: z.string().trim().min(1, "Vendor is required").max(100),
    licenseKey: z.string().trim().min(1, "License key is required").max(200),
    seats: z.coerce.number().int("Seats must be a whole number").min(1, "At least 1 seat").max(100000),
    purchaseDate: isoDate,
    expiryDate: isoDate,
    cost: z.coerce.number().min(0, "Cost cannot be negative").max(10_000_000),
  })
  .refine((v) => v.expiryDate >= v.purchaseDate, {
    message: "Expiry date must be on or after the purchase date",
    path: ["expiryDate"],
  });

export const assigneeInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.email("Invalid email").trim().max(200),
});

export const idSchema = z.string().trim().min(1).max(100);

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialActionState: ActionState = { ok: false };
