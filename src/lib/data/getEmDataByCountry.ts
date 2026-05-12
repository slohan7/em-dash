import { emergingMarketData } from "@/data/assets/emData.seed";

export function getEmDataByCountry(iso2: string) {
  const normalized = iso2.toUpperCase().startsWith("US-") ? "US" : iso2.toUpperCase();
  return (
    emergingMarketData.find((data) => data.countryIso2 === normalized) ?? null
  );
}
