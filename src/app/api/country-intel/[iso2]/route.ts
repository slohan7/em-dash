import { NextResponse } from "next/server";
import { fetchGdelt } from "@/lib/intel/fetchGdelt";
import { fetchAllRssFeeds } from "@/lib/intel/fetchRss";
import { RSS_FEEDS_BY_ISO2, buildGdeltQuery } from "@/lib/intel/rssFeeds";
import type { IntelItem } from "@/lib/intel/types";

// Cache each iso2's results for 30 minutes via Next.js ISR
export const revalidate = 1800;

const INTEL_TIMEOUT_MS = 4_000;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), INTEL_TIMEOUT_MS);
    promise
      .then((value) => resolve(value))
      .catch(() => resolve(fallback))
      .finally(() => clearTimeout(timer));
  });
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ iso2: string }> }
) {
  const { iso2 } = await params;
  const iso2Upper = iso2.toUpperCase();
  const lens = new URL(req.url).searchParams.get("lens") ?? undefined;

  const gdeltQuery = buildGdeltQuery(iso2Upper, lens);
  const rssFeeds = RSS_FEEDS_BY_ISO2[iso2Upper] ?? [];

  // Fan out: GDELT + all RSS feeds in parallel; neither blocks the other
  const [gdeltItems, rssItems] = await Promise.all([
    withTimeout(fetchGdelt(gdeltQuery), []),
    withTimeout(fetchAllRssFeeds(rssFeeds), []),
  ]);

  const allItems: IntelItem[] = [...gdeltItems, ...rssItems];

  // Deduplicate by URL, sort newest-first, cap at 20
  const seen = new Set<string>();
  const items = allItems
    .filter((item) => {
      if (!item.url || seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20);

  return NextResponse.json({
    items,
    fetchedAt: new Date().toISOString(),
  });
}
