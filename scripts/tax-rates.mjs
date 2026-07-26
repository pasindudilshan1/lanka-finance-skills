#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";

export const TAX_SOURCE_CHECKLIST = {
  inlandRevenueDepartment: "https://www.ird.gov.lk/",
  actsAndGazettes: "https://www.ird.gov.lk/en/publications/SitePages/Acts.aspx",
  taxTables: "https://www.ird.gov.lk/en/publications/SitePages/Tax%20Charts.aspx"
};

export function requireRateVerification(taxType, suppliedRates = {}) {
  const verifiedOn = suppliedRates.verifiedOn;
  const sourceUrl = suppliedRates.sourceUrl;
  if (!verifiedOn || !sourceUrl) {
    throw new Error(`${taxType} requires current-rate verification. Provide verifiedOn and sourceUrl from IRD or the applicable Gazette/Act before calculating.`);
  }
  return {
    taxType,
    verifiedOn,
    sourceUrl,
    caution: "Rates and thresholds may change through budgets, amendments, and IRD notices."
  };
}

export function progressiveTax(amount, bands) {
  let remaining = Number(amount);
  let lower = 0;
  let tax = 0;
  const rows = [];
  for (const band of bands) {
    const upper = band.upTo ?? Infinity;
    const width = Math.max(0, Math.min(remaining, upper - lower));
    const bandTax = width * band.rate;
    rows.push({ from: lower, to: upper, taxable: width, rate: band.rate, tax: bandTax });
    tax += bandTax;
    remaining -= width;
    lower = upper;
    if (remaining <= 0) break;
  }
  return { amount, tax, rows };
}

export function flatTax(amount, rate) {
  return { amount: Number(amount), rate: Number(rate), tax: Number(amount) * Number(rate) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [command = "verify"] = process.argv.slice(2);
  if (command === "verify") {
    console.log(JSON.stringify({
      message: "Verify current Sri Lankan tax rates before calculation.",
      sources: TAX_SOURCE_CHECKLIST,
      requiredFields: ["verifiedOn", "sourceUrl", "rate schedule or threshold"]
    }, null, 2));
  }
}
