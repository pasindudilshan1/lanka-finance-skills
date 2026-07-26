---
name: cse-valuation
description: Estimate simple relative valuation for a CSE stock versus its sector peers using available P/E, P/B, dividend yield, market cap, and price data. Use for Colombo Stock Exchange peer comparison, not investment advice.
---

# CSE Valuation

Use `cse-company-snapshot`, `cse-sector-analysis`, and `cse-api-client` data. Keep the method simple: compare the target's P/E, P/B, dividend yield, and market cap against sector medians where fields are present.

## Guardrails

- Do not produce a buy/sell/hold recommendation.
- Call out stale, absent, or unofficial data.
- Explain whether outliers were excluded.
- Cite all live payload retrieval dates.
