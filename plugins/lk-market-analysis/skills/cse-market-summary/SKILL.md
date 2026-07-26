---
name: cse-market-summary
description: Produce a daily Colombo Stock Exchange market summary covering ASPI, S&P SL20, turnover, volume, trades, advances, declines, and market breadth via the unofficial dailyMarketSummery endpoint.
---

# CSE Market Summary

Fetch:

```bash
node scripts/cse-client.mjs dailyMarketSummery
```

Summarize only values present in the live payload. Include retrieval time, label the CSE API as unofficial, and note market session status if available.
