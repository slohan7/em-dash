import { claims } from "../../data/verticals/africa-energy-access/claims.seed";

export function getClaims(companyId?: string) {
  if (!companyId) return claims;
  return claims.filter((claim) => claim.entityId === companyId);
}
