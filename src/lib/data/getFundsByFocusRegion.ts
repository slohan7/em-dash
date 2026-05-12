import { funds } from "@/data/assets/funds.seed";

export function getFundsByFocusRegion(iso2: string) {
  const normalized = iso2.toUpperCase().startsWith("US-") ? "US" : iso2.toUpperCase();
  return funds.filter((fund) => fund.focusRegions.includes(normalized));
}
