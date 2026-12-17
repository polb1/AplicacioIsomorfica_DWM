import { describe, expect, it } from "vitest";
import { assigneeInputSchema, licenseInputSchema } from "@/lib/validation";

const valid = {
  product: "Figma",
  vendor: "Figma Inc.",
  licenseKey: "FIG-1",
  seats: "5",
  purchaseDate: "2026-01-01",
  expiryDate: "2027-01-01",
  cost: "120.5",
};

describe("licenseInputSchema", () => {
  it("coerces numeric form strings", () => {
    const r = licenseInputSchema.parse(valid);
    expect(r.seats).toBe(5);
    expect(r.cost).toBe(120.5);
  });
  it("rejects expiry before purchase", () => {
    const r = licenseInputSchema.safeParse({ ...valid, expiryDate: "2025-01-01" });
    expect(r.success).toBe(false);
  });
  it("rejects zero seats and empty product", () => {
    expect(licenseInputSchema.safeParse({ ...valid, seats: "0" }).success).toBe(false);
    expect(licenseInputSchema.safeParse({ ...valid, product: "  " }).success).toBe(false);
  });
});

describe("assigneeInputSchema", () => {
  it("requires a valid email", () => {
    expect(assigneeInputSchema.safeParse({ name: "A", email: "nope" }).success).toBe(false);
    expect(assigneeInputSchema.safeParse({ name: "A", email: "a@b.com" }).success).toBe(true);
  });
});
