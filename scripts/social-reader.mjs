#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CACHE_DIR = path.resolve(".cache", "social");
const TTL_MS = Number(process.env.SOCIAL_CACHE_TTL_MS || 15 * 60 * 1000);

export const MEDIA_SOURCES = {
  lbo: "https://www.lankabusinessonline.com/feed/",
  dailyft: "https://www.ft.lk/rss",
  economynext: "https://economynext.com/feed/",
  advocata: "https://www.advocata.org/commentary-archives?format=rss"
};

function clean(value) {
  return value
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRss(xml) {
  return [...xml.matchAll(/<item[\s\S]*?<\/item>/gi)].slice(0, 12).map((match) => {
    const item = match[0];
    const get = (tag) => clean(item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"))?.[1] || "");
    return {
      title: get("title"),
      link: get("link"),
      published: get("pubDate"),
      description: get("description").slice(0, 500)
    };
  }).filter((item) => item.title || item.link);
}

export async function readMediaFeed(name, options = {}) {
  const url = MEDIA_SOURCES[name];
  if (!url) throw new Error(`Unknown media source: ${name}`);
  const file = path.join(CACHE_DIR, `${name}.json`);
  if (!options.refresh && existsSync(file)) {
    const cached = JSON.parse(await readFile(file, "utf8"));
    if (Date.now() - cached.fetchedAt <= TTL_MS) return { ...cached, cacheHit: true };
  }

  const response = await fetch(url, { headers: { "user-agent": "lanka-finance-skills/0.1 reader" } });
  const xml = await response.text();
  const payload = {
    fetchedAt: Date.now(),
    fetchedAtIso: new Date().toISOString(),
    source: url,
    status: response.status,
    ok: response.ok,
    items: parseRss(xml)
  };
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(payload, null, 2));
  return payload;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [name = "economynext"] = process.argv.slice(2);
  readMediaFeed(name, { refresh: process.env.REFRESH === "1" })
    .then((payload) => console.log(JSON.stringify(payload, null, 2)))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
