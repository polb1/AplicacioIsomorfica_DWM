import type { License, LicenseStatus } from "@/types";

export const EXPIRING_THRESHOLD_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Parses a YYYY-MM-DD string as a UTC day (avoids timezone drift). */
function toUtcDay(date: string | Date): number {
  if (date instanceof Date) {
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  }
  const [y, m, d] = date.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Whole days from `now` until `expiryDate` (negative when already expired). */
export function daysUntilExpiry(expiryDate: string, now: Date = new Date()): number {
  return Math.round((toUtcDay(expiryDate) - toUtcDay(now)) / MS_PER_DAY);
}

/** A license is valid through its expiry day, expiring within the threshold. */
export function getLicenseStatus(
  expiryDate: string,
  now: Date = new Date(),
  thresholdDays: number = EXPIRING_THRESHOLD_DAYS,
): LicenseStatus {
  const days = daysUntilExpiry(expiryDate, now);
  if (days < 0) return "expired";
  if (days <= thresholdDays) return "expiring";
  return "active";
}

export function usedSeats(license: Pick<License, "assignees">): number {
  return license.assignees.length;
}

export function freeSeats(license: Pick<License, "seats" | "assignees">): number {
  return Math.max(0, license.seats - license.assignees.length);
}

export function hasFreeSeats(license: Pick<License, "seats" | "assignees">): boolean {
  return freeSeats(license) > 0;
}

/** Masks a license key keeping only the last 4 characters visible. */
export function maskLicenseKey(key: string): string {
  if (key.length <= 4) return "•".repeat(key.length);
  return "•".repeat(Math.min(key.length - 4, 16)) + key.slice(-4);
}

export const STATUS_LABELS: Record<LicenseStatus, string> = {
  active: "Active",
  expiring: "Expiring soon",
  expired: "Expired",
};
