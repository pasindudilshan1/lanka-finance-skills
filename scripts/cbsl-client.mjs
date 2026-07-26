#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = "https://www.cbsl.gov.lk";
const CACHE_DIR = path.resolve(".cache", "cbsl");
const TTL_MS = Number(process.env.CBSL_CACHE_TTL_MS || 60 * 60 * 1000);

// Currencies published as small chart iframes at /cbsl_custom/charts/<ccy>/indexsmall.php.
// Each page exposes plain-text Indicative / Buy / Sell values plus a oneyear.php TSV series.
// Note: CBSL publishes the Chinese yuan as CNH (offshore), not CNY.
export const FX_CURRENCIES = ["usd", "gbp", "eur", "jpy", "cnh", "aud"];

// Page-only sources: the rate values are rendered client-side or shipped in
// downloadable spreadsheets, so we fetch the page text as context and flag that
// structured extraction is not yet implemented rather than pretend we parsed it.
// URLs verified to return HTTP 200 on 2026-07-27. Daily T-bill/policy rates live
// on the daily-indicators page; remittances on the quarterly bulletin.
export const CBSL_PAGES = {
  economicIndicators: "https://www.cbsl.gov.lk/en/statistics/economic-indicators",
  treasuryBills: "https://www.cbsl.gov.lk/en/statistics/economic-indicators/daily-indicators",
  remittances: "https://www.cbsl.gov.lk/en/quarterly-bulletin-of-workers-remittances-and-labour-migration"
};

const HEADERS = {
  "accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "user-agent": "lanka-finance-skills/0.1 smoke client"
};

function cachePath(name) {
  return path.join(CACHE_DIR, `${name}.json`);
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRateBlock(html) {
  // The chart iframe renders labelled <p> tags: "Indicative <n>", "Buy <n>", "Sell <n>".
  const text = stripHtml(html);
  const grab = (label) => {
    const match = text.match(new RegExp(`${label}\\s+([0-9][0-9,]*\\.?[0-9]*)`, "i"));
    if (!match) return null;
    const value = Number(match[1].replace(/,/g, ""));
    return Number.isFinite(value) ? value : null;
  };
  return {
    indicative: grab("Indicative"),
    buy: grab("Buy"),
    sell: grab("Sell")
  };
}

async function readFreshCache(file, refresh) {
  if (refresh || !existsSync(file)) return null;
  const cached = JSON.parse(await readFile(file, "utf8"));
  if (Date.now() - cached.fetchedAt <= TTL_MS) return { ...cached, cacheHit: true };
  return null;
}

async function writeJson(file, payload) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(payload, null, 2));
}

/** Fetch structured LKR exchange rates (indicative/buy/sell) for the published currencies. */
export async function fetchExchangeRates(options = {}) {
  const file = cachePath("exchangeRates");
  const cached = await readFreshCache(file, options.refresh);
  if (cached) return cached;

  const entries = await Promise.all(
    FX_CURRENCIES.map(async (ccy) => {
      const url = `${BASE}/cbsl_custom/charts/${ccy}/indexsmall.php`;
      try {
        const response = await fetch(url, { headers: HEADERS });
        const html = await response.text();
        return [ccy.toUpperCase(), { ...parseRateBlock(html), source: url, status: response.status }];
      } catch (error) {
        return [ccy.toUpperCase(), { indicative: null, buy: null, sell: null, source: url, error: error.message }];
      }
    })
  );

  const rates = Object.fromEntries(entries);
  const parsedCount = Object.values(rates).filter((r) => Number.isFinite(r.indicative)).length;
  const payload = {
    fetchedAt: Date.now(),
    fetchedAtIso: new Date().toISOString(),
    endpoint: "exchangeRates",
    source: `${BASE}/en/rates-and-indicators/exchange-rates`,
    official: true,
    structured: parsedCount > 0,
    note: "Indicative/Buy/Sell are LKR per 1 unit of the listed currency, from CBSL indicative-rate charts.",
    currencyCount: entries.length,
    parsedCount,
    rates
  };
  await writeJson(file, payload);
  return payload;
}

/** Fetch a CBSL page whose rate values are not yet structured (page text as context only). */
export async function fetchCbslPage(name, options = {}) {
  const url = CBSL_PAGES[name];
  if (!url) throw new Error(`Unknown CBSL page: ${name}. Known: ${Object.keys(CBSL_PAGES).join(", ")}`);
  const file = cachePath(name);
  const cached = await readFreshCache(file, options.refresh);
  if (cached) return cached;

  const response = await fetch(url, { headers: HEADERS });
  const html = await response.text();
  const payload = {
    fetchedAt: Date.now(),
    fetchedAtIso: new Date().toISOString(),
    endpoint: name,
    source: url,
    official: true,
    status: response.status,
    ok: response.ok,
    structured: false,
    note: "Page text only. Rate values are rendered client-side or in linked spreadsheets; open the source URL for exact figures and cite the retrieval date.",
    text: stripHtml(html).slice(0, 12000)
  };
  await writeJson(file, payload);
  return payload;
}

/** Unified entry: `exchangeRates` returns structured rates, other names return page text. */
export async function fetchCbslSource(name, options = {}) {
  if (name === "exchangeRates") return fetchExchangeRates(options);
  return fetchCbslPage(name, options);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [name = "exchangeRates"] = process.argv.slice(2);
  fetchCbslSource(name, { refresh: process.env.REFRESH === "1" })
    .then((payload) => {
      const preview = payload.text ? { ...payload, text: payload.text.slice(0, 1200) } : payload;
      console.log(JSON.stringify(preview, null, 2));
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
