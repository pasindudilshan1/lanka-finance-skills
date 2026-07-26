# lanka-finance-skills

> [!WARNING]
> This project is for educational and informational purposes only. It is not financial, investment, tax, legal, or securities advice. Verify Sri Lankan securities law, Inland Revenue Department guidance, CBSL publications, SEC/CSE notices, and licensed professional advice before acting on any output.

Agent Skills for Sri Lankan financial analysis, modeled after the `himself65/finance-skills` plugin layout and adapted around Sri Lankan data sources: the Colombo Stock Exchange, Central Bank of Sri Lanka, EPF/ETF and unit trust disclosures, tax law, regulatory notices, and local finance media.

## Install

Replace `<github-org>` with the GitHub owner after publishing:

```bash
npx skills add <github-org>/lanka-finance-skills
npx skills add <github-org>/lanka-finance-skills --plugin lk-market-analysis
```

Claude Code plugin-style install should also work with compatible tooling:

```bash
npx plugins add <github-org>/lanka-finance-skills
npx plugins add <github-org>/lanka-finance-skills --plugin lk-data-providers
```

## Data Source Status

| Source | Status | Notes |
|---|---|---|
| CSE API `https://www.cse.lk/api/...` | Unofficial / reverse-engineered | Endpoints can change without notice. Use `scripts/cse-client.mjs`, inspect live payloads, and keep fallbacks graceful. |
| CBSL exchange rates | Official — structured | `scripts/cbsl-client.mjs exchangeRates` parses indicative/buy/sell for USD, GBP, EUR, JPY, CNH, AUD from CBSL indicative-rate charts. |
| CBSL indicators / T-bills / remittances | Official — page text only | Values are rendered client-side or in linked spreadsheets. The client returns page text with `structured: false`; open the source page for exact figures and cite the retrieval date. |
| Inland Revenue Department tax guidance | Official public source | Rates and thresholds can change with budgets and amendments. Skills must verify before calculating. |
| SEC/CSE announcements | Official public source | Use latest notice date and source URL. |
| Media feeds | Third-party journalism and policy research | Read-only summarization; do not treat as primary regulatory or financial data. |

## Plugins

| Plugin | Purpose |
|---|---|
| `lk-data-providers` | Shared raw data clients for CSE, CBSL, EPF/ETF, and remittance data. |
| `lk-market-analysis` | CSE company snapshots, market summaries, top movers, sector analysis, valuation, IPO tracking, unit trusts, and treasury yield curves. |
| `lk-tax-tools` | APIT/PAYE, corporate tax, VAT, and WHT calculators with rate verification. |
| `lk-regulatory-intel` | SEC circulars, CBSL directions, and CSE listing disclosures. |
| `lk-social-readers` | Read-only Lanka Business Online, Daily FT, EconomyNext, and Advocata readers. |
| `lk-ui-tools` | Generative UI widgets for charts, heatmaps, yield curves, and market tables. |
| `lk-skill-creator` | Quality rubric and authoring workflow for new Sri Lankan finance skills. |

## Smoke Tests

```bash
npm run smoke
npm run smoke:cse
npm run smoke:tax
```

Network-based smoke tests fetch live public data. If an endpoint fails, capture the raw response shape before changing downstream analysis logic.
