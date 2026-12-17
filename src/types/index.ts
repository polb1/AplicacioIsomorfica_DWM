export interface Assignee {
  id: string;
  name: string;
  email: string;
  assignedAt: string; // ISO date
}

export interface License {
  id: string;
  product: string;
  vendor: string;
  licenseKey: string;
  seats: number;
  purchaseDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  cost: number; // yearly cost in EUR
  assignees: Assignee[];
  createdAt: string;
  updatedAt: string;
}

export type LicenseInput = Pick<
  License,
  "product" | "vendor" | "licenseKey" | "seats" | "purchaseDate" | "expiryDate" | "cost"
>;

export type LicenseStatus = "active" | "expiring" | "expired";

export interface DashboardStats {
  totalLicenses: number;
  expiringSoon: License[];
  expired: License[];
  seatsUsed: number;
  seatsTotal: number;
  totalYearlyCost: number;
}
