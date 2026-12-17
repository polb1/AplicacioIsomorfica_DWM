import { beforeEach, describe, expect, it, vi } from "vitest";
import type { License } from "@/types";

const tx = vi.hoisted(() => {
  const t = {
    set: vi.fn(),
    sadd: vi.fn(),
    del: vi.fn(),
    srem: vi.fn(),
    exec: vi.fn(),
  };
  return t;
});

const redisMock = vi.hoisted(() => ({
  smembers: vi.fn(),
  mget: vi.fn(),
  get: vi.fn(),
  set: vi.fn(),
  multi: vi.fn(),
}));

vi.mock("@/lib/redis", () => ({ redis: redisMock }));

import {
  LicenseNotFoundError,
  SeatAssignmentError,
  assignSeat,
  computeDashboardStats,
  createLicense,
  deleteLicense,
  getLicense,
  listLicenses,
  unassignSeat,
  updateLicense,
} from "@/services/license-service";

const base = (over: Partial<License> = {}): License => ({
  id: "lic-1",
  product: "Slack Pro",
  vendor: "Salesforce",
  licenseKey: "SLK-1234-5678",
  seats: 2,
  purchaseDate: "2026-01-01",
  expiryDate: "2027-01-01",
  cost: 1000,
  assignees: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  for (const fn of [tx.set, tx.sadd, tx.del, tx.srem]) fn.mockReturnValue(tx);
  tx.exec.mockResolvedValue([]);
  redisMock.multi.mockReturnValue(tx);
});

describe("listLicenses", () => {
  it("returns [] without calling mget when the set is empty", async () => {
    redisMock.smembers.mockResolvedValue([]);
    expect(await listLicenses()).toEqual([]);
    expect(redisMock.mget).not.toHaveBeenCalled();
  });

  it("loads every key, skips missing ones and sorts by expiry", async () => {
    redisMock.smembers.mockResolvedValue(["a", "b", "c"]);
    redisMock.mget.mockResolvedValue([
      base({ id: "a", expiryDate: "2027-05-01" }),
      null,
      base({ id: "c", expiryDate: "2026-02-01" }),
    ]);
    const result = await listLicenses();
    expect(redisMock.mget).toHaveBeenCalledWith("license:a", "license:b", "license:c");
    expect(result.map((l) => l.id)).toEqual(["c", "a"]);
  });
});

describe("getLicense", () => {
  it("reads the license:<id> key", async () => {
    redisMock.get.mockResolvedValue(base());
    expect(await getLicense("lic-1")).toEqual(base());
    expect(redisMock.get).toHaveBeenCalledWith("license:lic-1");
  });
});

describe("createLicense", () => {
  it("stores the JSON and adds the id to the set in one transaction", async () => {
    const lic = await createLicense({
      product: "Figma",
      vendor: "Figma Inc.",
      licenseKey: "FIG-1",
      seats: 5,
      purchaseDate: "2026-01-01",
      expiryDate: "2027-01-01",
      cost: 500,
    });
    expect(lic.assignees).toEqual([]);
    expect(tx.set).toHaveBeenCalledWith(`license:${lic.id}`, lic);
    expect(tx.sadd).toHaveBeenCalledWith("licenses", lic.id);
    expect(tx.exec).toHaveBeenCalledOnce();
  });
});

describe("updateLicense", () => {
  it("throws when the license does not exist", async () => {
    redisMock.get.mockResolvedValue(null);
    await expect(updateLicense("x", base())).rejects.toBeInstanceOf(LicenseNotFoundError);
  });

  it("refuses to reduce seats below assigned count", async () => {
    redisMock.get.mockResolvedValue(
      base({ assignees: [
        { id: "1", name: "A", email: "a@x.com", assignedAt: "" },
        { id: "2", name: "B", email: "b@x.com", assignedAt: "" },
      ] }),
    );
    await expect(updateLicense("lic-1", { ...base(), seats: 1 })).rejects.toBeInstanceOf(
      SeatAssignmentError,
    );
    expect(redisMock.set).not.toHaveBeenCalled();
  });

  it("keeps assignees and saves the new fields", async () => {
    redisMock.get.mockResolvedValue(base());
    const updated = await updateLicense("lic-1", { ...base(), cost: 2000 });
    expect(updated.cost).toBe(2000);
    expect(redisMock.set).toHaveBeenCalledWith("license:lic-1", updated);
  });
});

describe("deleteLicense", () => {
  it("removes the key and the set member together", async () => {
    await deleteLicense("lic-1");
    expect(tx.del).toHaveBeenCalledWith("license:lic-1");
    expect(tx.srem).toHaveBeenCalledWith("licenses", "lic-1");
    expect(tx.exec).toHaveBeenCalledOnce();
  });
});

describe("assignSeat", () => {
  it("adds an assignee when seats are free", async () => {
    redisMock.get.mockResolvedValue(base());
    const updated = await assignSeat("lic-1", { name: "Anna", email: "Anna@Corp.com" });
    expect(updated.assignees).toHaveLength(1);
    expect(updated.assignees[0]).toMatchObject({ name: "Anna", email: "anna@corp.com" });
    expect(redisMock.set).toHaveBeenCalledWith("license:lic-1", updated);
  });

  it("fails when there are no free seats", async () => {
    redisMock.get.mockResolvedValue(
      base({ seats: 1, assignees: [{ id: "1", name: "A", email: "a@x.com", assignedAt: "" }] }),
    );
    await expect(assignSeat("lic-1", { name: "B", email: "b@x.com" })).rejects.toThrow(
      /No free seats/,
    );
    expect(redisMock.set).not.toHaveBeenCalled();
  });

  it("fails when the email already has a seat", async () => {
    redisMock.get.mockResolvedValue(
      base({ assignees: [{ id: "1", name: "A", email: "a@x.com", assignedAt: "" }] }),
    );
    await expect(assignSeat("lic-1", { name: "A2", email: "A@x.com" })).rejects.toThrow(
      /already has a seat/,
    );
  });

  it("fails when the license does not exist", async () => {
    redisMock.get.mockResolvedValue(null);
    await expect(assignSeat("x", { name: "A", email: "a@x.com" })).rejects.toBeInstanceOf(
      LicenseNotFoundError,
    );
  });
});

describe("unassignSeat", () => {
  it("removes the assignee by id", async () => {
    redisMock.get.mockResolvedValue(
      base({ assignees: [{ id: "1", name: "A", email: "a@x.com", assignedAt: "" }] }),
    );
    const updated = await unassignSeat("lic-1", "1");
    expect(updated.assignees).toEqual([]);
  });
});

describe("computeDashboardStats", () => {
  it("aggregates statuses, seats and cost", () => {
    const now = new Date("2026-06-15T00:00:00Z");
    const stats = computeDashboardStats(
      [
        base({ id: "ok", expiryDate: "2027-01-01", seats: 10, cost: 100 }),
        base({
          id: "soon",
          expiryDate: "2026-06-30",
          seats: 5,
          cost: 50,
          assignees: [{ id: "1", name: "A", email: "a@x.com", assignedAt: "" }],
        }),
        base({ id: "old", expiryDate: "2026-01-01", seats: 1, cost: 10 }),
      ],
      now,
    );
    expect(stats.totalLicenses).toBe(3);
    expect(stats.expiringSoon.map((l) => l.id)).toEqual(["soon"]);
    expect(stats.expired.map((l) => l.id)).toEqual(["old"]);
    expect(stats.seatsUsed).toBe(1);
    expect(stats.seatsTotal).toBe(16);
    expect(stats.totalYearlyCost).toBe(160);
  });
});
