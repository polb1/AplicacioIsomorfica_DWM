/**
 * Seeds Upstash Redis with realistic sample licenses.
 * Usage: npm run seed            (only if the database is empty)
 *        npm run seed -- --reset (deletes every license first)
 */
import {
  assignSeat,
  createLicense,
  deleteLicense,
  listLicenses,
} from "@/services/license-service";
import type { LicenseInput } from "@/types";

/** Date relative to today as YYYY-MM-DD so the data stays realistic over time. */
function daysFromToday(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

type Seed = LicenseInput & { people: [string, string][] };

const PEOPLE: [string, string][] = [
  ["Laura Martínez", "laura.martinez@acme.example"],
  ["Jordi Puig", "jordi.puig@acme.example"],
  ["Marta Soler", "marta.soler@acme.example"],
  ["David García", "david.garcia@acme.example"],
  ["Núria Vidal", "nuria.vidal@acme.example"],
  ["Pau Ferrer", "pau.ferrer@acme.example"],
  ["Anna Roca", "anna.roca@acme.example"],
  ["Marc Serra", "marc.serra@acme.example"],
];
const pick = (...idx: number[]) => idx.map((i) => PEOPLE[i]);

const SEEDS: Seed[] = [
  { product: "Microsoft 365 Business Standard", vendor: "Microsoft", licenseKey: "M365-BST-7Q2KX-9PLM3-VW8RT", seats: 10, purchaseDate: daysFromToday(-200), expiryDate: daysFromToday(165), cost: 1490.4, people: pick(0, 1, 2, 3, 4, 5, 6, 7) },
  { product: "Adobe Creative Cloud All Apps", vendor: "Adobe", licenseKey: "ADBE-CC-1192-4471-8820-3365", seats: 3, purchaseDate: daysFromToday(-345), expiryDate: daysFromToday(20), cost: 2735.64, people: pick(2, 6) },
  { product: "JetBrains All Products Pack", vendor: "JetBrains", licenseKey: "JB-APP-5XK9-22LQ-M0ZD-77RA", seats: 5, purchaseDate: daysFromToday(-120), expiryDate: daysFromToday(245), cost: 3445, people: pick(1, 3, 5, 7) },
  { product: "Slack Pro", vendor: "Salesforce", licenseKey: "SLK-PRO-T0ACME-55821", seats: 15, purchaseDate: daysFromToday(-358), expiryDate: daysFromToday(7), cost: 1566, people: pick(0, 1, 2, 3, 4, 5, 6, 7) },
  { product: "Zoom Workplace Pro", vendor: "Zoom", licenseKey: "ZM-WP-88231-AC-0921", seats: 4, purchaseDate: daysFromToday(-380), expiryDate: daysFromToday(-15), cost: 599.6, people: pick(0, 4) },
  { product: "Atlassian Jira Software Cloud", vendor: "Atlassian", licenseKey: "ATL-JIRA-CLD-4F9A-21BC-90DE", seats: 10, purchaseDate: daysFromToday(-60), expiryDate: daysFromToday(305), cost: 945, people: pick(1, 3, 5, 7, 0) },
  { product: "Figma Professional", vendor: "Figma", licenseKey: "FGM-PRO-AC-7734-1129", seats: 2, purchaseDate: daysFromToday(-340), expiryDate: daysFromToday(25), cost: 360, people: pick(2, 6) },
  { product: "1Password Business", vendor: "AgileBits", licenseKey: "1PW-BIZ-ACME-K2M9-QX44", seats: 12, purchaseDate: daysFromToday(-30), expiryDate: daysFromToday(335), cost: 1150.8, people: pick(0, 1, 2, 3, 4, 5, 6, 7) },
];

async function main() {
  const reset = process.argv.includes("--reset");
  const existing = await listLicenses();
  if (existing.length > 0 && !reset) {
    console.log(`Database already has ${existing.length} licenses. Run "npm run seed -- --reset" to replace them.`);
    return;
  }
  for (const l of existing) await deleteLicense(l.id);
  if (existing.length) console.log(`Deleted ${existing.length} existing licenses.`);

  for (const { people, ...input } of SEEDS) {
    const license = await createLicense(input);
    for (const [name, email] of people) await assignSeat(license.id, { name, email });
    console.log(`✓ ${input.product} (${people.length}/${input.seats} seats, expires ${input.expiryDate})`);
  }
  console.log(`Seeded ${SEEDS.length} licenses.`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
