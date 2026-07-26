#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE_URL = "https://www.cse.lk/api";
const CACHE_DIR = path.resolve(".cache", "cse");
const DEFAULT_TTL_MS = Number(process.env.CSE_CACHE_TTL_MS || 5 * 60 * 1000);

const ENDPOINTS = {
  companyInfoSummery: { method: "POST", bodyKeys: ["symbol"] },
  dailyMarketSummery: { method: "POST", bodyKeys: [] },
  topGainers: { method: "POST", bodyKeys: [] },
  topLooses: { method: "POST", bodyKeys: [] },
  mostActiveTrades: { method: "POST", bodyKeys: [] },
  allSectors: { method: "POST", bodyKeys: [] },
  chartData: { method: "POST", bodyKeys: ["symbol"] },
  tradeSummary: { method: "POST", bodyKeys: ["symbol"] },
  todaySharePrice: { method: "POST", bodyKeys: [] },
  companyChartDataByStock: { method: "POST", bodyKeys: ["symbol"] },
  getNewListingsRelatedNoticesAnnouncements: { method: "POST", bodyKeys: [] },
  approvedAnnouncement: { method: "POST", bodyKeys: [] },
  getBuyInBoardAnnouncements: { method: "POST", bodyKeys: [] }
};

function stableKey(endpoint, params) {
  const suffix = Object.keys(params).sort().map((k) => `${k}-${String(params[k]).replace(/[^a-z0-9.-]/gi, "_")}`).join("_");
  return path.join(CACHE_DIR, `${endpoint}${suffix ? `_${suffix}` : ""}.json`);
}

async function readCache(file, ttlMs) {
  if (!existsSync(file)) return null;
  const cached = JSON.parse(await readFile(file, "utf8"));
  if (Date.now() - cached.fetchedAt > ttlMs) return null;
  return { ...cached, cacheHit: true };
}

async function writeCache(file, payload) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(payload, null, 2));
}

async function fetchJson(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "accept": "application/json, text/plain, */*",
      "content-type": "application/json",
      "user-agent": "lanka-finance-skills/0.1 smoke client",
      ...(options?.headers || {})
    }
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { rawText: text.slice(0, 4000) };
  }
  return { ok: response.ok, status: response.status, url, data };
}

export async function cseRequest(endpoint, params = {}, options = {}) {
  if (!ENDPOINTS[endpoint]) {
    throw new Error(`Unknown CSE endpoint: ${endpoint}`);
  }

  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
  const cacheFile = stableKey(endpoint, params);
  const cached = await readCache(cacheFile, ttlMs);
  if (cached && !options.refresh) return cached;

  const endpointMeta = ENDPOINTS[endpoint];
  const url = new URL(`${BASE_URL}/${endpoint}`);
  let result;

  if (endpointMeta.method === "GET") {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
    });
    result = await fetchJson(url);
  } else {
    const body = {};
    for (const key of endpointMeta.bodyKeys || []) {
      if (params[key] !== undefined) body[key] = params[key];
    }
    // Verified-working shape: POST with params on the query string, JSON content-type,
    // no body. If CSE changes and rejects it, fall back to a form-encoded body, then GET.
    Object.entries(body).forEach(([key, value]) => url.searchParams.set(key, value));
    result = await fetchJson(url, { method: "POST" });
    if (!result.ok || result.data?.apierror) {
      const form = new URLSearchParams(body);
      result = await fetchJson(url, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: form.toString()
      });
    }
    if (!result.ok || result.data?.apierror) {
      result = await fetchJson(url);
    }
  }

  const payload = {
    fetchedAt: Date.now(),
    fetchedAtIso: new Date().toISOString(),
    endpoint,
    params,
    source: result.url,
    unofficial: true,
    status: result.status,
    ok: result.ok,
    data: result.data
  };
  await writeCache(cacheFile, payload);
  return payload;
}

function summarize(payload) {
  const data = payload.data;
  const keys = data && typeof data === "object" ? Object.keys(data).slice(0, 20) : [];
  return {
    endpoint: payload.endpoint,
    ok: payload.ok,
    status: payload.status,
    source: payload.source,
    fetchedAtIso: payload.fetchedAtIso,
    topLevelKeys: keys,
    sample: Array.isArray(data) ? data.slice(0, 3) : data
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [endpoint = "dailyMarketSummery", symbolOrJson] = process.argv.slice(2);
  const params = symbolOrJson?.trim()?.startsWith("{")
    ? JSON.parse(symbolOrJson)
    : symbolOrJson
      ? { symbol: symbolOrJson }
      : {};
  cseRequest(endpoint, params, { refresh: process.env.REFRESH === "1" })
    .then((payload) => console.log(JSON.stringify(summarize(payload), null, 2)))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
