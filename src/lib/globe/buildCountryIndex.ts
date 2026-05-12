import { africaEnergyAccessVertical } from "@/data/verticals/africa-energy-access/vertical.config";
import { companies as africaEACompanies } from "@/data/verticals/africa-energy-access/companies.seed";
import { countryProfiles } from "@/data/countries/countryProfiles.seed";
import { stateProfiles } from "@/data/us/stateProfiles.seed";
import type { Company, CountryProfile, Vertical } from "@/lib/claims/claimTypes";

// Add new verticals here as they are built out.
const VERTICAL_REGISTRY: Array<{ vertical: Vertical; companies: Company[] }> = [
  { vertical: africaEnergyAccessVertical, companies: africaEACompanies },
];

export interface CountryGlobeEntry {
  iso2: string;
  countryId: string;
  countryName: string;
  hqCompanies: Company[];
  primaryMarketCompanies: Company[];
  otherCompanies: Company[];
  userAddedCompanies: Company[];
  profile: CountryProfile | null;
}

export function buildCountryIndex(): Map<string, CountryGlobeEntry> {
  // Profile lookups: country profiles keyed by countryId, state profiles keyed by iso2
  const profileMap = new Map(countryProfiles.map((p) => [p.countryId, p]));
  const stateProfileMap = new Map(stateProfiles.map((p) => [p.iso2, p]));

  // Build countryId → { iso2, name } from all registered verticals
  const countryMeta = new Map<string, { iso2: string; name: string }>();
  for (const { vertical } of VERTICAL_REGISTRY) {
    for (const country of vertical.countries) {
      countryMeta.set(country.id, { iso2: country.iso2, name: country.name });
    }
  }

  const index = new Map<string, CountryGlobeEntry>();

  for (const { companies } of VERTICAL_REGISTRY) {
    for (const company of companies) {
      for (const countryId of company.countryIds) {
        const meta = countryMeta.get(countryId);
        if (!meta) continue;

        if (!index.has(meta.iso2)) {
          index.set(meta.iso2, {
            iso2: meta.iso2,
            countryId,
            countryName: meta.name,
            hqCompanies: [],
            primaryMarketCompanies: [],
            otherCompanies: [],
            userAddedCompanies: [],
            profile: profileMap.get(countryId) ?? null,
          });
        }

        const entry = index.get(meta.iso2)!;

        if (company.hqCountryId === countryId) {
          entry.hqCompanies.push(company);
        } else if (company.primaryMarketGeography === countryId) {
          entry.primaryMarketCompanies.push(company);
        } else {
          entry.otherCompanies.push(company);
        }
      }
    }
  }

  // Register US states that have profiles — highlighted on the globe even without companies.
  // New states are added to stateProfiles.seed.ts; no other file change needed.
  for (const profile of stateProfiles) {
    if (!index.has(profile.iso2)) {
      index.set(profile.iso2, {
        iso2: profile.iso2,
        countryId: profile.countryId,
        countryName: profile.name,
        hqCompanies: [],
        primaryMarketCompanies: [],
        otherCompanies: [],
        userAddedCompanies: [],
        profile,
      });
    } else {
      // State already in index (e.g., added via a future vertical) — attach profile
      const entry = index.get(profile.iso2)!;
      if (!entry.profile) entry.profile = profile;
    }
  }

  // Ensure any country profiles not yet in the index are also registered
  for (const profile of countryProfiles) {
    const existingByIso2 = [...index.values()].find((e) => e.countryId === profile.countryId);
    if (!existingByIso2 && stateProfileMap.get(profile.iso2) === undefined) {
      // fallback: add entry keyed by iso2 for profiles without companies
      index.set(profile.iso2, {
        iso2: profile.iso2,
        countryId: profile.countryId,
        countryName: profile.name,
        hqCompanies: [],
        primaryMarketCompanies: [],
        otherCompanies: [],
        userAddedCompanies: [],
        profile,
      });
    }
  }

  return index;
}
