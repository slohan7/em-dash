import { scorecards } from "../../data/verticals/africa-energy-access/scorecards.config";
import { getMissingTierOneFields } from "../../lib/claims/claimUtils";
import { Claim, Company } from "../../lib/claims/claimTypes";
import { scoreCompany } from "../../lib/scoring/scoringEngine";
import { ScoreBreakdown } from "./ScoreBreakdown";
import { CompanySnapshot } from "./CompanySnapshot";
import { SourceBackedFacts } from "./SourceBackedFacts";

export function CompanyProfile({
  company,
  claims,
  claimsMap,
}: {
  company: Company;
  claims: Claim[];
  claimsMap: Record<string, Record<string, Claim[]>>;
}) {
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

  const missingTierOne = getMissingTierOneFields(company.id);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <CompanySnapshot company={company} />
      <section>
        <h2>Tier 1 fields with missing evidence</h2>
        {missingTierOne.length ? (
          <ul>
            {missingTierOne.map((field) => (
              <li key={field}>{field}: missing</li>
            ))}
          </ul>
        ) : (
          <p>No Tier 1 gaps found.</p>
        )}
      </section>
      <ScoreBreakdown result={bankability} />
      <ScoreBreakdown result={venture} />
      <SourceBackedFacts claims={claims} />
    </div>
  );
}
