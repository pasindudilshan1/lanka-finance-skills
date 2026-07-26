---
name: cse-api-client
description: Shared cached client for unofficial Colombo Stock Exchange API endpoints including chartData, tradeSummary, todaySharePrice, companyChartDataByStock, companyInfoSummery, dailyMarketSummery, topGainers, topLooses, mostActiveTrades, allSectors, approvedAnnouncement, and getBuyInBoardAnnouncements. Use whenever Sri Lankan CSE raw market data or endpoint schema probing is needed.
---

# CSE API Client

Use `scripts/cse-client.mjs` as the thin adapter around `https://www.cse.lk/api/...`.

## Rules

- Treat every CSE API response as unofficial and schema-unstable.
- Fetch a live sample before relying on field names.
- Preserve full symbols such as `LOLC.N0000`.
- Cache responses under `.cache/cse/` and show `fetchedAtIso` in analysis.

## Commands

```bash
node scripts/cse-client.mjs companyInfoSummery LOLC.N0000
node scripts/cse-client.mjs dailyMarketSummery
node scripts/cse-client.mjs todaySharePrice
REFRESH=1 node scripts/cse-client.mjs allSectors
```

If an endpoint fails, report the status, source URL, top-level keys or raw-text sample, and avoid inventing a schema.
