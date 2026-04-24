import { Claim, ConfidenceLevel, EvidenceType } from "./claimTypes";

export const TIER_ONE_FIELDS = [
  "funding_amount",
  "funding_date",
  "investor_names",
  "lenders",
  "dfi_participation",
  "mw_installed",
  "customer_count",
  "mini_grid_site_count",
  "connection_count",
  "repayment_rate",
  "default_rate",
  "operating_countries",
  "major_partnerships",
] as const;

export const TIER_TWO_FIELDS = [
  "business_model",
  "customer_type",
  "likely_capital_stack_fit",
  "market_positioning",
  "likely_investor_fit",
  "expansion_potential",
] as const;

export const TIER_THREE_FIELDS = [
  "risks",
  "diligence_questions",
  "analyst_view",
  "what_would_change_our_mind",
  "score_explanations",
] as const;

export const EVIDENCE_POLICY_TEXT = `
Verification standard
- A claim is "verified" only when the cited source explicitly supports the exact value stored.
- last_verified_date is the date the analyst checked the source and confirmed support.
- If interpretation or synthesis is required, classify as inferred or analyst_estimate, not verified.

Field tier policy
- Tier 1 fields must have explicit source support or be recorded as missing.
- Tier 2 fields may be analyst estimates, but must include notes.
- Tier 3 fields are analyst judgment and should be transparent about rationale.

Confidence inheritance
- Any derived output inherits the lowest confidence among the claims used.
- This applies to score dimensions, total scores, analyst-view suggestions, and future memo outputs.
`.trim();

const CONFIDENCE_ORDER: ConfidenceLevel[] = ["high", "medium", "low"];

export function isVerifiedEvidence(evidenceType: EvidenceType): boolean {
  return (
    evidenceType === "verified_primary_source" ||
    evidenceType === "verified_secondary_source"
  );
}

export function deriveLowestConfidence(claims: Claim[]): ConfidenceLevel {
  if (!claims.length) return "low";

  return claims.reduce<ConfidenceLevel>((lowest, claim) => {
    return CONFIDENCE_ORDER.indexOf(claim.confidence) >
      CONFIDENCE_ORDER.indexOf(lowest)
      ? claim.confidence
      : lowest;
  }, "high");
}
