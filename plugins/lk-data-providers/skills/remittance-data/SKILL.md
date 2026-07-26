---
name: remittance-data
description: Retrieve Sri Lankan workers' remittance and labour migration data from CBSL external-sector publications, quarterly bulletins, and official statistical releases.
---

# Remittance Data

Start with `scripts/cbsl-client.mjs remittances`. It returns page text with `structured: false`, so open the latest CBSL external-sector release or quarterly bulletin linked from the page for the actual figures.

## Output Requirements

- Show period, value, currency, year-over-year change if available, and source.
- Separate worker remittances from labour migration departures.
- Use official CBSL or Sri Lanka Bureau of Foreign Employment data for primary figures.

When comparing periods, align monthly with monthly and quarterly with quarterly.
