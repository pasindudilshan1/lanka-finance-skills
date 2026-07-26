---
name: cbsl-exchange-rates
description: Fetch and summarize Central Bank of Sri Lanka exchange-rate pages for LKR against currencies such as USD, GBP, EUR, JPY, CNY, and AUD. Use for daily indicative, buying, selling, or cross-rate requests that require official CBSL sourcing.
---

# CBSL Exchange Rates

```bash
node scripts/cbsl-client.mjs exchangeRates
```

Returns structured `rates` for USD, GBP, EUR, JPY, CNH, and AUD, each with `indicative`, `buy`, and `sell` values (LKR per 1 unit of the currency), parsed from the official CBSL indicative-rate charts.

## Workflow

1. Report `indicative`/`buy`/`sell` for the requested currency and cite `source` plus `fetchedAtIso`.
2. State explicitly which category (indicative, buying TT, or selling TT) you are quoting.
3. Check `parsedCount`/`currencyCount` — if a currency parsed as `null`, say so instead of guessing; open the `source` page for the exact value.
4. Note that CBSL publishes the Chinese yuan as CNH (offshore); there is no separate CNY series here.

Never substitute commercial FX rates unless the user explicitly asks for market quotes rather than CBSL rates.
