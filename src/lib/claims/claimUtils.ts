import { claims } from "../../data/verticals/africa-energy-access/claims.seed";
import { sources } from "../../data/verticals/africa-energy-access/sources.seed";
import { Claim, ConfidenceLevel, Source } from "./claimTypes";
import { deriveLowestConfidence, TIER_ONE_FIELDS } from "./evidencePolicy";

export type ClaimsMap = Record<string, Record<string, Claim[]>>;

export function getClaimsForCompany(companyId: string): Claim[] {
  return claims.filter(
    (claim) => claim.entityType === "company" && claim.entityId === companyId,
  );
}

export function getClaimsForField(
  companyId: string,
  fieldName: string,
): Claim[] {
  return getClaimsForCompany(companyId).filter(
    (claim) => claim.fieldName === fieldName,
  );
}

export function getLowestConfidence(companyClaims: Claim[]): ConfidenceLevel {
  return deriveLowestConfidence(companyClaims);
}

export function hasUsableEvidence(claim: Claim): boolean {
  return claim.evidenceType !== "missing";
}

export function buildClaimsMap(allClaims: Claim[]): ClaimsMap {
  return allClaims.reduce<ClaimsMap>((acc, claim) => {
    if (!acc[claim.entityId]) {
      acc[claim.entityId] = {};
    }

    if (!acc[claim.entityId][claim.fieldName]) {
      acc[claim.entityId][claim.fieldName] = [];
    }

    acc[claim.entityId][claim.fieldName].push(claim);
    return acc;
  }, {});
}

export function formatSourceCitation(source: Source): string {
  const published = source.publishedDate ? ` (${source.publishedDate})` : "";
  return `${source.publisher}: ${source.title}${published}`;
}

export function getSourceById(sourceId?: string): Source | undefined {
  if (!sourceId) return undefined;
  return sources.find((source) => source.id === sourceId);
}

export function getMissingTierOneFields(companyId: string): string[] {
  return TIER_ONE_FIELDS.filter((fieldName) => {
    const fieldClaims = getClaimsForField(companyId, fieldName);
    return !fieldClaims.some((claim) => claim.evidenceType !== "missing");
  });
}
