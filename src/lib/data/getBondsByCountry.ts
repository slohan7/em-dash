import { bonds } from "@/data/assets/bonds.seed";

export function getBondsByCountry(iso2: string) {
  const normalized = iso2.toUpperCase().startsWith("US-") ? "US" : iso2.toUpperCase();
  return bonds.filter((bond) => bond.issuerCountryIso2 === normalized);
}
