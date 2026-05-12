import type {
  Bond,
  EmergingMarketData,
  Fund,
  PublicEquity,
} from "@/lib/claims/claimTypes";
import type { CountryGlobeEntry } from "./buildCountryIndex";

export type ActiveLens =
  | "private_equity"
  | "public_equity"
  | "bonds"
  | "funds"
  | "emerging_market"
  | "all";

export const LENS_OPTIONS: Array<{ id: ActiveLens; label: string }> = [
  { id: "all", label: "All" },
  { id: "private_equity", label: "Private" },
  { id: "public_equity", label: "Public" },
  { id: "bonds", label: "Bonds" },
  { id: "funds", label: "Funds" },
  { id: "emerging_market", label: "EM" },
];

function addRegionHighlight(
  highlights: Set<string>,
  iso2: string,
  countryIndex: Map<string, CountryGlobeEntry>,
) {
  if (iso2 === "US") {
    for (const key of countryIndex.keys()) {
      if (key.startsWith("US-")) highlights.add(key);
    }
    return;
  }

  highlights.add(iso2);
}

export function buildDynamicHighlightSet(
  lens: ActiveLens,
  countryIndex: Map<string, CountryGlobeEntry>,
  publicEquities: PublicEquity[],
  bonds: Bond[],
  funds: Fund[],
  emData: EmergingMarketData[] = [],
): Set<string> {
  const highlights = new Set<string>();

  if (lens === "all" || lens === "private_equity") {
    for (const [iso2, entry] of countryIndex) {
      const hasCompanies =
        entry.hqCompanies.length > 0 ||
        entry.primaryMarketCompanies.length > 0 ||
        entry.otherCompanies.length > 0 ||
        entry.userAddedCompanies.length > 0;
      if (hasCompanies || entry.profile) highlights.add(iso2);
    }
  }

  if (lens === "all" || lens === "public_equity") {
    for (const equity of publicEquities) {
      addRegionHighlight(highlights, equity.countryIso2, countryIndex);
    }
  }

  if (lens === "all" || lens === "bonds") {
    for (const bond of bonds) {
      addRegionHighlight(highlights, bond.issuerCountryIso2, countryIndex);
    }
  }

  if (lens === "all" || lens === "funds") {
    for (const fund of funds) {
      for (const iso2 of fund.focusRegions) {
        addRegionHighlight(highlights, iso2, countryIndex);
      }
    }
  }

  if (lens === "all" || lens === "emerging_market") {
    for (const data of emData) {
      addRegionHighlight(highlights, data.countryIso2, countryIndex);
    }
  }

  return highlights;
}
