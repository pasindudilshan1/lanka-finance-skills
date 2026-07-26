---
name: apit-paye-calculator
description: Calculate Sri Lankan Advance Personal Income Tax or PAYE for monthly employment income after verifying current IRD APIT tables, tax-free thresholds, reliefs, and rate bands.
---

# APIT/PAYE Calculator

Before calculating, verify current rates from IRD or the relevant Act/Gazette. Use `scripts/tax-rates.mjs verify` to remind the agent of required fields.

## Required Inputs

- Monthly employment income.
- Tax year or assessment year.
- Verified rate table source URL and verification date.
- Allowances, reliefs, terminal benefits, and non-cash benefits if relevant.

Show taxable income, band-by-band tax, monthly APIT, assumptions, and source date.
