import Parser from "rss-parser";
import type { IntelItem } from "./types";
import type { RssFeed } from "./rssFeeds";

const TIMEOUT_MS = 6_000;

const LEGISLATIVE_RE =
  /legislat|regulation|bill\b|act\b|parliament|ministry|minister|government|policy|EPRA|NERC|REA|KERC|tariff|electrification\s+fund/i;

const COMPANY_RE =
  /M-?KOPA|Husk\s?Power|CrossBoundary|Sun\s?King|PowerGen|Greenlight\s?Planet/i;

function classify(title: string): IntelItem["type"] {
  if (LEGISLATIVE_RE.test(title)) return "legislative";
  if (COMPANY_RE.test(title)) return "company";
  return "news";
}

const parser = new Parser({ timeout: TIMEOUT_MS });

async function parseFeedWithTimeout(url: string) {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("rss timeout")), TIMEOUT_MS)
  );
  return Promise.race([parser.parseURL(url), timeout]);
}

async function fetchSingleFeed(feed: RssFeed): Promise<IntelItem[]> {
  try {
    const parsed = await parseFeedWithTimeout(feed.url);
    return (parsed.items ?? [])
      .slice(0, 12)
      .map((item) => ({
        title: (item.title ?? "").trim(),
        url: item.link ?? item.guid ?? "",
        source: feed.name,
        date: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
        type: classify(item.title ?? ""),
      }))
      .filter((item) => item.title && item.url);
  } catch {
    // Silently drop failing feeds — GDELT is the primary source
    return [];
  }
}

export async function fetchAllRssFeeds(feeds: RssFeed[]): Promise<IntelItem[]> {
  const results = await Promise.allSettled(feeds.map(fetchSingleFeed));
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}
