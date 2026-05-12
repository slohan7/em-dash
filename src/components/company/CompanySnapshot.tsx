import { claims as seededClaims } from "@/data/verticals/africa-energy-access/claims.seed";
import { scorecards } from "@/data/verticals/africa-energy-access/scorecards.config";
import { buildClaimsMap } from "@/lib/claims/claimUtils";
import {
  TIER_ONE_FIELDS,
  TIER_TWO_FIELDS,
  TIER_THREE_FIELDS,
} from "@/lib/claims/evidencePolicy";
import { Claim, Company, ConfidenceLevel } from "@/lib/claims/claimTypes";
import { scoreCompany } from "@/lib/scoring/scoringEngine";

const FIELD_GROUPS = [
  { title: "Tier 1 Metrics", fields: TIER_ONE_FIELDS },
  { title: "Tier 2 Signals", fields: TIER_TWO_FIELDS },
  { title: "Tier 3 Judgment", fields: TIER_THREE_FIELDS },
] as const;

const CONFIDENCE_RANK: Record<ConfidenceLevel, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function formatFieldName(fieldName: string) {
  return fieldName.replace(/_/g, " ");
}

function confidenceColor(confidence: ConfidenceLevel) {
  if (confidence === "high") return "#86efac";
  if (confidence === "medium") return "#fde68a";
  return "#fca5a5";
}

function confidenceBadge(confidence: ConfidenceLevel) {
  return `${confidence} confidence`;
}

function buildUserClaims(company: Company): Claim[] {
  return Object.entries(company.criteriaFields ?? {}).map(([fieldName, field]) => ({
    id: `${company.id}-${fieldName}`,
    entityType: "company",
    entityId: company.id,
    fieldName,
    value: field.value,
    evidenceType: "analyst_estimate",
    confidence: field.confidence,
    lastVerifiedDate: "user-entered",
    notes: field.notes,
  }));
}

function deriveEnteredConfidence(company: Company): ConfidenceLevel {
  const fields = Object.values(company.criteriaFields ?? {});
  if (!fields.length) return "low";

  return fields.reduce<ConfidenceLevel>((lowest, field) => {
    return CONFIDENCE_RANK[field.confidence] > CONFIDENCE_RANK[lowest]
      ? field.confidence
      : lowest;
  }, "high");
}

function getCompanyClaims(company: Company) {
  const sourceBackedClaims = seededClaims.filter((claim) => claim.entityId === company.id);
  return sourceBackedClaims.length ? sourceBackedClaims : buildUserClaims(company);
}

export function CompanySnapshot({ company }: { company: Company }) {
  const companyClaims = getCompanyClaims(company);
  const claimsMap = buildClaimsMap(companyClaims);
  const bankability = scoreCompany({
    company,
    claimsMap,
    scorecardConfig: scorecards[0],
  });
  const venture = scoreCompany({
    company,
    claimsMap,
    scorecardConfig: scorecards[1],
  });
  const enteredConfidence = deriveEnteredConfidence(company);
  const hasCriteriaFields = Boolean(
    company.criteriaFields && Object.keys(company.criteriaFields).length,
  );

  return (
    <section>
      <h1>{company.name}</h1>
      {company.description && <p>{company.description}</p>}
      {company.subsectorId && (
        <p>
          Subsector: <strong>{company.subsectorId}</strong>
        </p>
      )}
      {company.countryIds.length > 0 && (
        <p>
          Countries in scope: <strong>{company.countryIds.join(", ")}</strong>
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}>
        {[
          {
            label: "Bankability",
            score: bankability.weightedScore,
            confidence: bankability.confidence,
          },
          {
            label: "Venture",
            score: venture.weightedScore,
            confidence: venture.confidence,
          },
          ...(hasCriteriaFields
            ? [
                {
                  label: "Entered Fields",
                  score: undefined,
                  confidence: enteredConfidence,
                },
              ]
            : []),
        ].map(({ label, score, confidence }) => (
          <span
            key={label}
            style={{
              display: "inline-flex",
              gap: 6,
              alignItems: "center",
              border: "1px solid #334155",
              borderRadius: 6,
              padding: "4px 8px",
              fontSize: 11,
              color: "#cbd5e1",
              background: "rgba(15,23,42,0.72)",
            }}
          >
            <strong>{label}</strong>
            {score === undefined ? "Not scored" : score}
            <span style={{ color: confidenceColor(confidence) }}>
              {confidenceBadge(confidence)}
            </span>
          </span>
        ))}
      </div>

      {hasCriteriaFields && (
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {FIELD_GROUPS.map((group) => {
            const groupFields = group.fields.filter(
              (fieldName) => company.criteriaFields?.[fieldName],
            );
            if (!groupFields.length) return null;

            return (
              <div key={group.title}>
                <h3
                  style={{
                    margin: "0 0 6px",
                    fontSize: 11,
                    color: "#94a3b8",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {group.title}
                </h3>
                <div style={{ display: "grid", gap: 6 }}>
                  {groupFields.map((fieldName) => {
                    const field = company.criteriaFields?.[fieldName];
                    if (!field) return null;

                    return (
                      <div
                        key={fieldName}
                        style={{
                          border: "1px solid #334155",
                          borderRadius: 6,
                          padding: "7px 8px",
                          background: "rgba(15,23,42,0.5)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            justifyContent: "space-between",
                            alignItems: "baseline",
                          }}
                        >
                          <strong style={{ fontSize: 12 }}>
                            {formatFieldName(fieldName)}
                          </strong>
                          <span
                            style={{
                              fontSize: 10,
                              color: confidenceColor(field.confidence),
                              whiteSpace: "nowrap",
                            }}
                          >
                            {confidenceBadge(field.confidence)}
                          </span>
                        </div>
                        <p style={{ margin: "5px 0 0", fontSize: 12, lineHeight: 1.5 }}>
                          {field.value}
                        </p>
                        {field.notes && (
                          <p
                            style={{
                              margin: "4px 0 0",
                              fontSize: 11,
                              color: "#94a3b8",
                              lineHeight: 1.45,
                            }}
                          >
                            Note: {field.notes}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
