import { describe, expect, it } from "vitest";
import {
  daysUntilExpiry,
  freeSeats,
  getLicenseStatus,
  hasFreeSeats,
  maskLicenseKey,
  usedSeats,
} from "@/lib/license-status";
import type { Assignee } from "@/types";

const NOW = new Date("2026-06-15T10:00:00Z");

const assignee = (n: number): Assignee => ({
  id: `a${n}`,
  name: `User ${n}`,
  email: `user${n}@example.com`,
  assignedAt: NOW.toISOString(),
});

describe("daysUntilExpiry", () => {
  it("returns 0 on the expiry day", () => {
    expect(daysUntilExpiry("2026-06-15", NOW)).toBe(0);
  });
  it("returns positive days for future dates", () => {
    expect(daysUntilExpiry("2026-07-15", NOW)).toBe(30);
  });
  it("returns negative days for past dates", () => {
    expect(daysUntilExpiry("2026-06-10", NOW)).toBe(-5);
  });
});

describe("getLicenseStatus", () => {
  it("is active when expiry is beyond 30 days", () => {
    expect(getLicenseStatus("2026-07-16", NOW)).toBe("active");
  });
  it("is expiring exactly at the 30 day boundary", () => {
    expect(getLicenseStatus("2026-07-15", NOW)).toBe("expiring");
  });
  it("is expiring on the expiry day itself", () => {
    expect(getLicenseStatus("2026-06-15", NOW)).toBe("expiring");
  });
  it("is expired the day after expiry", () => {
    expect(getLicenseStatus("2026-06-14", NOW)).toBe("expired");
  });
  it("respects a custom threshold", () => {
    expect(getLicenseStatus("2026-06-25", NOW, 7)).toBe("active");
  });
});

describe("seats", () => {
  it("counts used and free seats", () => {
    const lic = { seats: 3, assignees: [assignee(1)] };
    expect(usedSeats(lic)).toBe(1);
    expect(freeSeats(lic)).toBe(2);
    expect(hasFreeSeats(lic)).toBe(true);
  });
  it("has no free seats when full", () => {
    const lic = { seats: 2, assignees: [assignee(1), assignee(2)] };
    expect(freeSeats(lic)).toBe(0);
    expect(hasFreeSeats(lic)).toBe(false);
  });
  it("never returns negative free seats", () => {
    const lic = { seats: 1, assignees: [assignee(1), assignee(2)] };
    expect(freeSeats(lic)).toBe(0);
  });
});

describe("maskLicenseKey", () => {
  it("keeps only the last 4 characters", () => {
    expect(maskLicenseKey("ABCD-EFGH-1234")).toBe("••••••••••1234");
  });
  it("fully masks short keys", () => {
    expect(maskLicenseKey("abc")).toBe("•••");
  });
});
