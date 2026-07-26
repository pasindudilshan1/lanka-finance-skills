---
name: cse-sector-analysis
description: Analyze CSE sector-level performance and relative valuation across Colombo Stock Exchange business sectors using the unofficial allSectors endpoint and peer data where available.
---

# CSE Sector Analysis

Fetch:

```bash
node scripts/cse-client.mjs allSectors
```

Use the returned sector definitions as the source of truth. For valuation comparisons, combine sector membership with company snapshots or today-share-price payloads, and state any missing P/E, P/B, or dividend-yield fields.
