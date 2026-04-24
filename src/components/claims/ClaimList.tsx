import { Claim } from "../../lib/claims/claimTypes";
import { getSourceById } from "../../lib/claims/claimUtils";
import { CompositeEvidenceBadge } from "./CompositeEvidenceBadge";
import { SourceLink } from "./SourceLink";

export function ClaimList({ claims }: { claims: Claim[] }) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {claims.map((claim) => {
        const source = getSourceById(claim.sourceId);
        return (
          <article
            key={claim.id}
            style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{claim.fieldName}</strong>
              <CompositeEvidenceBadge claims={[claim]} />
            </div>
            <p style={{ margin: "6px 0" }}>{String(claim.value ?? "Missing")}</p>
            <SourceLink source={source} />
            {claim.notes ? <p style={{ color: "#555" }}>Note: {claim.notes}</p> : null}
          </article>
        );
      })}
    </div>
  );
}
