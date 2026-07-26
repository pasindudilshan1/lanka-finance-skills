# lanka-finance-skills

This repository contains Agent Skills for Sri Lankan financial analysis.

## Operating Rules

- Treat every output as educational and informational, not advice.
- Verify current Sri Lankan law, tax rates, market notices, and regulatory directions from official sources before presenting a calculation as current.
- Label unofficial or reverse-engineered data sources clearly. The CSE API under `https://www.cse.lk/api/` has no stable public schema guarantee.
- Prefer the shared scripts in `scripts/` for deterministic fetches, caching, and smoke checks.
- For CSE symbols, preserve the full board suffix such as `LOLC.N0000`.
- For tax skills, cite the verification date and source used for rates.

## Build Order

1. Maintain `lk-data-providers` first.
2. Build analysis skills on top of the provider scripts.
3. Keep skill instructions concise and move brittle implementation into scripts or references.
