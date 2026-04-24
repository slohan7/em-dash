import { Claim } from "../../lib/claims/claimTypes";
import { getLowestConfidence } from "../../lib/claims/claimUtils";
import { ConfidenceBadge } from "./ConfidenceBadge";
import { EvidenceBadge } from "./EvidenceBadge";

export function CompositeEvidenceBadge({ claims }: { claims: Claim[] }) {
  if (!claims.length) return <EvidenceBadge evidenceType="missing" />;

  const worstConfidence = getLowestConfidence(claims);
  const primaryType = claims[0]?.evidenceType ?? "missing";

  return (
    <div style={{ display: "flex", gap: 8 }}>
      <EvidenceBadge evidenceType={primaryType} />
      <ConfidenceBadge confidence={worstConfidence} />
    </div>
  );
}
