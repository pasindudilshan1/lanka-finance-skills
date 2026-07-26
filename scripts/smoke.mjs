#!/usr/bin/env node
import { cseRequest } from "./cse-client.mjs";
import { fetchExchangeRates } from "./cbsl-client.mjs";
import { readMediaFeed } from "./social-reader.mjs";

// Each check must assert that real data came back, not merely HTTP 200. A page
// that loads but yields no figures is a FAIL, so empty scrapes can't pass silently.
async function run() {
  const [scope = "all", symbol = "LOLC.N0000"] = process.argv.slice(2);
  const checks = [];

  if (scope === "all" || scope === "cse") {
    checks.push(["cse companyInfoSummery", async () => {
      const r = await cseRequest("companyInfoSummery", { symbol }, { refresh: true, ttlMs: 0 });
      const info = r.data?.reqSymbolInfo;
      const price = info?.lastTradedPrice ?? info?.closingPrice;
      if (!(Number(price) > 0)) throw new Error("no traded price in payload");
      return { source: r.source, detail: `${info.symbol} @ ${price}` };
    }]);
    checks.push(["cse dailyMarketSummery", async () => {
      const r = await cseRequest("dailyMarketSummery", {}, { refresh: true, ttlMs: 0 });
      const row = Array.isArray(r.data) ? (Array.isArray(r.data[0]) ? r.data[0][0] : r.data[0]) : null;
      if (!(Number(row?.asi) > 0)) throw new Error("no ASI index value in payload");
      return { source: r.source, detail: `ASPI ${row.asi}, S&P SL20 ${row.spp}` };
    }]);
  }

  if (scope === "all" || scope === "cbsl") {
    checks.push(["cbsl exchangeRates", async () => {
      const r = await fetchExchangeRates({ refresh: true });
      const usd = r.rates?.USD?.indicative;
      if (!(Number(usd) > 0)) throw new Error("no USD indicative rate parsed");
      return { source: r.source, detail: `USD/LKR ${usd} (${r.parsedCount}/${r.currencyCount} currencies)` };
    }]);
  }

  if (scope === "all" || scope === "social") {
    checks.push(["social economynext", async () => {
      const r = await readMediaFeed("economynext", { refresh: true });
      if (!(r.items?.length > 0)) throw new Error("no feed items parsed");
      return { source: r.source, detail: `${r.items.length} items, latest: ${r.items[0].title.slice(0, 60)}` };
    }]);
  }

  const results = await Promise.all(checks.map(async ([name, task]) => {
    try {
      const out = await task();
      return { name, ok: true, ...out };
    } catch (error) {
      return { name, ok: false, error: error.message, cause: error.cause?.message };
    }
  }));

  console.log(JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    console.error(`\n${failed.length}/${results.length} checks FAILED: ${failed.map((f) => f.name).join(", ")}`);
    process.exitCode = 1;
  } else {
    console.error(`\nAll ${results.length} checks passed.`);
  }
}

run().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
