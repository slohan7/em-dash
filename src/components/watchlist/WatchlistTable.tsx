import Link from "next/link";
import { scorecards } from "@/data/verticals/africa-energy-access/scorecards.config";
import { buildClaimsMap } from "@/lib/claims/claimUtils";
import { Claim, Company } from "@/lib/claims/claimTypes";
import { scoreCompany } from "@/lib/scoring/scoringEngine";
import { ScoreResult } from "@/lib/scoring/scoringTypes";
import { AnalystViewBadge } from "./AnalystViewBadge";
import { ScoreCell } from "./ScoreCell";

const SUBSECTOR_LABEL: Record<string, string> = {
  paygo: "PAYGo Solar",
  mini_grid: "Mini-Grid",
};

const SUBSECTOR_COLOR: Record<string, { bg: string; color: string }> = {
  paygo: { bg: "#1a2f1a", color: "#3fb950" },
  mini_grid: { bg: "#111827", color: "#58a6ff" },
};

function deriveFinalView({
  bankability,
  venture,
}: {
  bankability: ScoreResult;
  venture: ScoreResult;
}) {
  const hasEnoughData =
    bankability.scoredDimensions >= 4 || venture.scoredDimensions >= 4;
  if (!hasEnoughData) return "Watch but insufficient data" as const;
  if ((bankability.weightedScore ?? 0) >= 75 && bankability.confidence !== "low")
    return "Blended-finance candidate" as const;
  if ((venture.weightedScore ?? 0) >= 70 && venture.confidence !== "low")
    return "VC-watch" as const;
  if ((bankability.weightedScore ?? 0) >= 60) return "Bankability-watch" as const;
  return "Pass for now" as const;
}

const COL_HEADER: React.CSSProperties = {
  padding: "10px 16px",
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: "#6e7681",
  textAlign: "left",
  borderBottom: "1px solid #30363d",
  whiteSpace: "nowrap",
};

const COL_CELL: React.CSSProperties = {
  padding: "14px 16px",
  borderBottom: "1px solid #21262d",
  verticalAlign: "middle",
};

export function WatchlistTable({
  companies,
  claims,
}: {
  companies: Company[];
  claims: Claim[];
}) {
  const claimsMap = buildClaimsMap(claims);

  const rows = companies.map((company) => {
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
    const analystView =
      company.analystViewOverride ?? {
        value: deriveFinalView({ bankability, venture }),
        source: "system_generated" as const,
      };
    return { company, bankability, venture, analystView };
  });

  const subsectorStyle = (id: string) =>
    SUBSECTOR_COLOR[id] ?? { bg: "#21262d", color: "#8b949e" };

  return (
    <div
      style={{
        borderRadius: 10,
        border: "1px solid #30363d",
        overflow: "hidden",
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "#161b22",
        }}
      >
        <thead>
          <tr style={{ background: "#0d1117" }}>
            <th style={COL_HEADER}>Company</th>
            <th style={COL_HEADER}>Subsector</th>
            <th style={COL_HEADER}>Bankability</th>
            <th style={COL_HEADER}>Venture Scalability</th>
            <th style={COL_HEADER}>Analyst View</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ company, bankability, venture, analystView }) => {
            const ss = subsectorStyle(company.subsectorId);
            return (
              <tr key={company.id}>
                {/* Company */}
                <td style={COL_CELL}>
                  <Link
                    href={`/companies/${company.slug}`}
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#e6edf3",
                      textDecoration: "none",
                      display: "block",
                    }}
                  >
                    {company.name}
                  </Link>
                  {company.countryIds.length > 0 && (
                    <span
                      style={{
                        fontSize: 11,
                        color: "#6e7681",
                        marginTop: 2,
                        display: "block",
                      }}
                    >
                      {company.countryIds.join(", ")}
                    </span>
                  )}
                </td>

                {/* Subsector */}
                <td style={COL_CELL}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      background: ss.bg,
                      color: ss.color,
                      padding: "3px 8px",
                      borderRadius: 5,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {SUBSECTOR_LABEL[company.subsectorId] ?? company.subsectorId}
                  </span>
                </td>

                {/* Bankability */}
                <td style={COL_CELL}>
                  <ScoreCell
                    score={bankability.weightedScore}
                    confidence={bankability.confidence}
                  />
                </td>

                {/* Venture */}
                <td style={COL_CELL}>
                  <ScoreCell
                    score={venture.weightedScore}
                    confidence={venture.confidence}
                  />
                </td>

                {/* Analyst View */}
                <td style={COL_CELL}>
                  <AnalystViewBadge analystView={analystView} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
