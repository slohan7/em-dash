export interface RssFeed {
  url: string;
  name: string;
}

// Local news RSS feeds per country ISO2.
// All standard WordPress /feed endpoints — verify and extend as needed.
export const RSS_FEEDS_BY_ISO2: Record<string, RssFeed[]> = {
  KE: [
    { url: "https://www.businessdailyafrica.com/feed", name: "Business Daily Africa" },
    { url: "https://kenyanwallstreet.com/feed/", name: "Kenyan Wall Street" },
    { url: "https://www.standardmedia.co.ke/rss", name: "The Standard (Kenya)" },
    { url: "https://nation.africa/kenya/feed", name: "Nation Africa" },
  ],
  NG: [
    { url: "https://punchng.com/feed/", name: "Punch" },
    { url: "https://businessday.ng/feed/", name: "BusinessDay NG" },
    { url: "https://www.vanguardngr.com/feed/", name: "Vanguard" },
    { url: "https://www.thisdaylive.com/index.php/feed/", name: "This Day Live" },
  ],
};

// GDELT Full Text Search queries per country.
// Uses `sourcecountry:` to restrict to in-country sources, plus energy/policy topic terms.
export const GDELT_QUERIES: Record<string, string> = {
  KE: [
    "(energy OR electricity OR \"mini-grid\" OR paygo OR legislature",
    "OR regulation OR EPRA OR \"energy access\" OR \"rural electrification\"",
    "OR \"Energy Act\" OR \"net metering\")",
    "sourcecountry:ke",
  ].join(" "),
  NG: [
    "(energy OR electricity OR \"mini-grid\" OR paygo OR legislature",
    "OR regulation OR NERC OR REA OR \"energy access\" OR \"rural electrification\"",
    "OR \"Electricity Act\" OR \"rural electrification fund\")",
    "sourcecountry:ng",
  ].join(" "),
};

// GDELT queries for US states — use state name as keyword filter; sourcecountry:us narrows to US media
export const US_STATE_GDELT_QUERIES: Record<string, string> = {
  "US-CA": '(California) (energy OR electricity OR "clean energy" OR CPUC OR NEM OR solar OR storage OR legislation OR regulation OR climate)',
  "US-TX": '(Texas) (energy OR electricity OR ERCOT OR "Public Utility Commission" OR grid OR solar OR wind OR legislation OR regulation)',
  "US-NY": '(New York) (energy OR electricity OR NYSERDA OR offshore wind OR "Clean Energy Standard" OR legislation OR regulation OR climate)',
  "US-WA": '(Washington State) (energy OR electricity OR WUTC OR CETA OR "Clean Energy" OR hydro OR legislation OR regulation)',
  "US-MA": '(Massachusetts) (energy OR electricity OR DOER OR "Solar SMART" OR offshore wind OR legislation OR regulation OR "Mass Save")',
  "US-CO": '(Colorado) (energy OR electricity OR "Colorado PUC" OR Xcel OR solar OR wind OR legislation OR regulation OR "clean energy")',
  "US-IL": '(Illinois) (energy OR electricity OR CEJA OR ComEd OR Ameren OR solar OR legislation OR regulation OR "clean energy")',
  "US-FL": '(Florida) (energy OR electricity OR "Florida PSC" OR solar OR FPL OR legislation OR regulation)',
  "US-NV": '(Nevada) (energy OR electricity OR "Nevada PUC" OR NV Energy OR solar OR storage OR legislation OR regulation)',
  "US-AZ": '(Arizona) (energy OR electricity OR "Arizona ACC" OR APS OR solar OR legislation OR regulation)',
};

function buildSourceCountryFilter(iso2: string) {
  return iso2.startsWith("US-") ? "sourcecountry:us" : `sourcecountry:${iso2.toLowerCase()}`;
}

function buildLensQuery(iso2: string, topicQuery: string) {
  if (iso2.startsWith("US-")) {
    const stateName = iso2.replace("US-", "");
    return `(${stateName}) ${topicQuery} sourcecountry:us`;
  }
  return `${topicQuery} ${buildSourceCountryFilter(iso2)}`;
}

// Fallback query for countries not in the registry above
export function buildDefaultGdeltQuery(iso2: string): string {
  // US states not individually listed
  if (iso2.startsWith("US-")) {
    const stateName = iso2.replace("US-", "");
    return `(${stateName}) (energy OR electricity OR legislation OR regulation OR investment) sourcecountry:us`;
  }
  return [
    "(energy OR electricity OR legislature OR regulation OR investment OR \"energy access\")",
    `sourcecountry:${iso2.toLowerCase()}`,
  ].join(" ");
}

export function buildGdeltQuery(iso2: string, lens?: string): string {
  const normalized = iso2.toUpperCase();
  const normalizedLens = lens?.toLowerCase();

  if (normalizedLens === "bonds") {
    return buildLensQuery(
      normalized,
      '("sovereign debt" OR bond OR eurobond OR yield OR "credit spread" OR CDS OR currency OR FX OR rating OR default OR fiscal)',
    );
  }

  if (normalizedLens === "equity") {
    return buildLensQuery(
      normalized,
      '("stock market" OR equity OR equities OR earnings OR IPO OR listing OR shares OR exchange OR dividend OR "market cap")',
    );
  }

  return (
    GDELT_QUERIES[normalized] ??
    US_STATE_GDELT_QUERIES[normalized] ??
    buildDefaultGdeltQuery(normalized)
  );
}
