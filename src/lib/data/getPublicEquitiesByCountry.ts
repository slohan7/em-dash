import { publicEquities } from "@/data/assets/publicEquities.seed";

export function getPublicEquitiesByCountry(iso2: string) {
  const normalized = iso2.toUpperCase().startsWith("US-") ? "US" : iso2.toUpperCase();
  return publicEquities.filter((equity) => equity.countryIso2 === normalized);
}
