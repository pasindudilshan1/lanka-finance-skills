---
name: treasury-yield-curve
description: Retrieve latest Sri Lankan Treasury bill and bond auction yields from CBSL and build a simple LKR government yield curve view with source dates and tenor labels.
---

# Treasury Yield Curve

Start with:

```bash
node scripts/cbsl-client.mjs treasuryBills
```

The client returns page text with `structured: false` — CBSL renders T-bill/T-bond yields client-side or in linked spreadsheets, so read the exact figures from the `source` page and cite the retrieval date. Do not infer numeric yields from the stripped page text alone.

Use official CBSL auction results or rate pages. Report tenor, yield, auction date, settlement date if available, and whether the value is weighted-average, accepted, or secondary-market yield.
