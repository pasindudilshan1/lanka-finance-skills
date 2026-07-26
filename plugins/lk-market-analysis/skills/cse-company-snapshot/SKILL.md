---
name: cse-company-snapshot
description: Pull a Colombo Stock Exchange company snapshot for a symbol such as LOLC.N0000, including live or latest price, change percent, market cap, sector, and source metadata via the unofficial CSE companyInfoSummery endpoint.
---

# CSE Company Snapshot

Use the shared adapter:

```bash
node scripts/cse-client.mjs companyInfoSummery LOLC.N0000
```

Report price, change percent, market cap, sector, date/time, and fields actually present in the payload. If fields are renamed or missing, show the discovered top-level keys and avoid filling gaps from memory.
