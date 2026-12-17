import { redis } from "@/lib/redis";
import { freeSeats, getLicenseStatus } from "@/lib/license-status";
import type { Assignee, DashboardStats, License, LicenseInput } from "@/types";

const LICENSES_SET = "licenses";
const licenseKey = (id: string) => `license:${id}`;

export class LicenseNotFoundError extends Error {
  constructor(id: string) {
    super(`License ${id} not found`);
    this.name = "LicenseNotFoundError";
  }
}

export class SeatAssignmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SeatAssignmentError";
  }
}

export async function listLicenses(): Promise<License[]> {
  const ids = await redis.smembers(LICENSES_SET);
  if (ids.length === 0) return [];
  const items = await redis.mget<(License | null)[]>(...ids.map(licenseKey));
  return items
    .filter((l): l is License => l !== null)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
}

export async function getLicense(id: string): Promise<License | null> {
  return redis.get<License>(licenseKey(id));
}

async function requireLicense(id: string): Promise<License> {
  const license = await getLicense(id);
  if (!license) throw new LicenseNotFoundError(id);
  return license;
}

export async function createLicense(input: LicenseInput): Promise<License> {
  const now = new Date().toISOString();
  const license: License = {
    ...input,
    id: crypto.randomUUID(),
    assignees: [],
    createdAt: now,
    updatedAt: now,
  };
  // Transaction keeps the key and the index set in sync.
  await redis.multi().set(licenseKey(license.id), license).sadd(LICENSES_SET, license.id).exec();
  return license;
}

export async function updateLicense(id: string, input: LicenseInput): Promise<License> {
  const current = await requireLicense(id);
  if (input.seats < current.assignees.length) {
    throw new SeatAssignmentError(
      `Seats cannot be lower than the ${current.assignees.length} seats already assigned`,
    );
  }
  const updated: License = { ...current, ...input, updatedAt: new Date().toISOString() };
  await redis.set(licenseKey(id), updated);
  return updated;
}

export async function deleteLicense(id: string): Promise<void> {
  await redis.multi().del(licenseKey(id)).srem(LICENSES_SET, id).exec();
}

export async function assignSeat(
  id: string,
  person: Pick<Assignee, "name" | "email">,
): Promise<License> {
  const license = await requireLicense(id);
  if (freeSeats(license) === 0) {
    throw new SeatAssignmentError("No free seats available for this license");
  }
  const email = person.email.toLowerCase();
  if (license.assignees.some((a) => a.email.toLowerCase() === email)) {
    throw new SeatAssignmentError(`${person.email} already has a seat on this license`);
  }
  const now = new Date().toISOString();
  const updated: License = {
    ...license,
    assignees: [
      ...license.assignees,
      { id: crypto.randomUUID(), name: person.name, email, assignedAt: now },
    ],
    updatedAt: now,
  };
  await redis.set(licenseKey(id), updated);
  return updated;
}

export async function unassignSeat(id: string, assigneeId: string): Promise<License> {
  const license = await requireLicense(id);
  const updated: License = {
    ...license,
    assignees: license.assignees.filter((a) => a.id !== assigneeId),
    updatedAt: new Date().toISOString(),
  };
  await redis.set(licenseKey(id), updated);
  return updated;
}

/** Pure aggregation, exported for testing. */
export function computeDashboardStats(licenses: License[], now: Date = new Date()): DashboardStats {
  return {
    totalLicenses: licenses.length,
    expiringSoon: licenses.filter((l) => getLicenseStatus(l.expiryDate, now) === "expiring"),
    expired: licenses.filter((l) => getLicenseStatus(l.expiryDate, now) === "expired"),
    seatsUsed: licenses.reduce((sum, l) => sum + l.assignees.length, 0),
    seatsTotal: licenses.reduce((sum, l) => sum + l.seats, 0),
    totalYearlyCost: licenses.reduce((sum, l) => sum + l.cost, 0),
  };
}

export async function getDashboardStats(now: Date = new Date()): Promise<DashboardStats> {
  return computeDashboardStats(await listLicenses(), now);
}
