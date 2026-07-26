---
name: cbsl-economic-indicators
description: Retrieve and summarize official CBSL economic indicators including inflation, policy rates, reserves, monetary aggregates, and monthly or weekly Economic Data Library values for Sri Lanka.
---

# CBSL Economic Indicators

Use `scripts/cbsl-client.mjs economicIndicators` first. It returns page text with `structured: false` (values are rendered client-side or in the Economic Data Library), so follow the official CBSL links to the exact table or publication for the numbers.

## Output Requirements

- Include indicator name, period, value, unit, source URL, and retrieval date.
- Distinguish daily, weekly, monthly, quarterly, and annual series.
- For policy rates and inflation, verify the latest dated release before summarizing.

If data is revised, prefer the latest CBSL publication and mention that historical values may be revised.
