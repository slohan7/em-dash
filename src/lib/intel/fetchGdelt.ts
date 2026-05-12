import type { IntelItem } from "./types";

const GDELT_ENDPOINT = "https://api.gdeltproject.org/api/v2/doc/doc";
const TIMEOUT_MS = 10_000;

const LEGISLATIVE_RE =
  /legislat|regulation|bill\b|act\b|parliament|ministry|minister|government|policy|EPRA|NERC|REA|KERC|tariff|electrification\s+fund/i;

const COMPANY_RE =
  /M-?KOPA|Husk\s?Power|CrossBoundary|Sun\s?King|PowerGen|Greenlight\s?Planet/i;

function classify(title: string): IntelItem["type"] {
  if (LEGISLATIVE_RE.test(title)) return "legislative";
  if (COMPANY_RE.test(title)) return "company";
  return "news";
}

// GDELT seendate: "20240115T120000Z" → ISO 8601
function parseGdeltDate(raw: string): string {
  const m = raw.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!m) return new Date().toISOString();
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
}

export async function fetchGdelt(query: string): Promise<IntelItem[]> {
  const url = new URL(GDELT_ENDPOINT);
  url.searchParams.set("query", query);
  url.searchParams.set("mode", "artlist");
  url.searchParams.set("maxrecords", "25");
  url.searchParams.set("format", "json");
  url.searchParams.set("timespan", "14d");
  url.searchParams.set("sort", "DateDesc");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    clearTimeout(timer);

    if (!res.ok) return [];

    // GDELT occasionally returns an HTML error page — guard against that
    const text = await res.text();
    if (text.trimStart().startsWith("<")) return [];

    const data = JSON.parse(text) as { articles?: unknown[] };
    const articles = data.articles ?? [];

    return (articles as Record<string, string>[])
      .map((a) => ({
        title: (a.title ?? "").trim(),
        url: a.url ?? "",
        source: a.domain ?? "GDELT",
        date: parseGdeltDate(a.seendate ?? ""),
        type: classify(a.title ?? ""),
      }))
      .filter((item) => item.title && item.url);
  } catch {
    clearTimeout(timer);
    return [];
  }
}
