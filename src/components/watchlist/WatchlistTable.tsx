import { scorecards } from "../../data/verticals/africa-energy-access/scorecards.config";
import { buildClaimsMap } from "../../lib/claims/claimUtils";
import { Claim, Company } from "../../lib/claims/claimTypes";
import { scoreCompany } from "../../lib/scoring/scoringEngine";
import { AnalystViewBadge } from "./AnalystViewBadge";
import { ScoreCell } from "./ScoreCell";

function deriveFinalView(bankability?: number, venture?: number) {
  if (bankability === undefined && venture === undefined) {
    return "Watch but insufficient data" as const;
  }
  if ((bankability ?? 0) >= 75) return "Blended-finance candidate" as const;
  if ((venture ?? 0) >= 70) return "VC-watch" as const;
  if ((bankability ?? 0) >= 60) return "Bankability-watch" as const;
  return "Pass for now" as const;
}

export function WatchlistTable({
  companies,
  claims,
}: {
  companies: Company[];
  claims: Claim[];
}) {
  const claimsMap = buildClaimsMap(claims);

  return (
    <table width="100%" cellPadding={8} style={{ borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th align="left">Company</th>
          <th align="left">Subsector</th>
          <th align="left">Bankability</th>
          <th align="left">Venture Scalability</th>
          <th align="left">Analyst View</th>
        </tr>
      </thead>
      <tbody>
        {companies.map((company) => {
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
              value: deriveFinalView(bankability.weightedScore, venture.weightedScore),
              source: "system_generated" as const,
            };

          return (
            <tr key={company.id} style={{ borderTop: "1px solid #eee" }}>
              <td>{company.name}</td>
              <td>{company.subsectorId}</td>
              <td>
                <ScoreCell
                  score={bankability.weightedScore}
                  confidence={bankability.confidence}
                />
              </td>
              <td>
                <ScoreCell score={venture.weightedScore} confidence={venture.confidence} />
              </td>
              <td>
                <AnalystViewBadge analystView={analystView} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
