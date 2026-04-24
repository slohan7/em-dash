import { EvidenceType } from "../../lib/claims/claimTypes";

const COLORS: Record<EvidenceType, string> = {
  verified_primary_source: "#0f766e",
  verified_secondary_source: "#0369a1",
  inferred: "#a16207",
  analyst_estimate: "#6d28d9",
  missing: "#9ca3af",
};

export function EvidenceBadge({ evidenceType }: { evidenceType: EvidenceType }) {
  return (
    <span
      style={{
        padding: "2px 8px",
        borderRadius: 999,
        color: "white",
        background: COLORS[evidenceType],
        fontSize: 12,
      }}
    >
      {evidenceType}
    </span>
  );
}
