---
name: cse-top-movers
description: Identify CSE top gainers, losers, and most active counters by volume or value using unofficial topGainers, topLooses, and mostActiveTrades endpoints.
---

# CSE Top Movers

Fetch all three endpoints when available:

```bash
node scripts/cse-client.mjs topGainers
node scripts/cse-client.mjs topLooses
node scripts/cse-client.mjs mostActiveTrades
```

Normalize names, symbols, price, change percent, volume, and turnover only after inspecting payload keys. Clearly separate gainers, losers, and activity rankings.
