import { countryProfiles } from "@/data/countries/countryProfiles.seed";

export function getCountryProfile(countryId: string) {
  return countryProfiles.find((p) => p.countryId === countryId) ?? null;
}

export function getAllCountryProfiles() {
  return countryProfiles;
}
