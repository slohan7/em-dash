import { Claim, ConfidenceLevel } from "@/lib/claims/claimTypes";
import { hasUsableEvidence } from "@/lib/claims/claimUtils";
import { deriveLowestConfidence } from "@/lib/claims/evidencePolicy";
import { ScoreCompanyInput, ScoreResult } from "./scoringTypes";

function evaluateAnalystView(params: {
  bankabilityScore?: number;
  ventureScore?: number;
  confidence: ConfidenceLevel;
  scoredDimensions: number;
}): ScoreResult["classification"] {
  if (params.scoredDimensions < 4) {
    return "Watch but insufficient data";
  }

  if ((params.bankabilityScore ?? 0) >= 75 && params.confidence !== "low") {
    return "Blended-finance candidate";
  }

  if ((params.ventureScore ?? 0) >= 70 && params.confidence !== "low") {
    return "VC-watch";
  }

  if ((params.bankabilityScore ?? 0) >= 60) {
    return "Bankability-watch";
  }

  return "Pass for now";
}

export function scoreCompany({
  company,
  claimsMap,
  scorecardConfig,
}: ScoreCompanyInput): ScoreResult {
  const companyClaimsByField = claimsMap[company.id] ?? {};

  const dimensionResults = scorecardConfig.dimensions.map((dimension) => {
    const expectedFields =
      dimension.evidenceFieldsBySubsector[company.subsectorId] ??
      dimension.evidenceFieldsBySubsector.default ??
      [];

    const scopedClaims: Claim[] = expectedFields.flatMap(
      (fieldName) => companyClaimsByField[fieldName] ?? [],
    );

    const usableClaims = scopedClaims.filter(hasUsableEvidence);
    const evaluated = dimension.evaluate({
      company,
      claimsByField: companyClaimsByField,
      subsectorId: company.subsectorId,
    });

    if (!usableClaims.length || !evaluated) {
      return {
        dimensionId: dimension.id,
        label: dimension.label,
        weight: dimension.weight,
        status: "not_scored" as const,
        confidence: "low" as ConfidenceLevel,
        claimsUsed: [],
        explanation: "Not scored — insufficient data.",
      };
    }

    const usedClaims = usableClaims.filter((claim) =>
      evaluated.claimsUsed.includes(claim.id),
    );

    return {
      dimensionId: dimension.id,
      label: dimension.label,
      weight: dimension.weight,
      status: "scored" as const,
      score: evaluated.score,
      confidence: deriveLowestConfidence(usedClaims),
      claimsUsed: evaluated.claimsUsed,
      explanation: evaluated.explanation,
    };
  });

  const scoredDimensions = dimensionResults.filter((d) => d.status === "scored");

  const weightedSum = scoredDimensions.reduce(
    (acc, dim) => acc + (dim.score ?? 0) * dim.weight,
    0,
  );

  const totalWeight = scoredDimensions.reduce((acc, dim) => acc + dim.weight, 0);

  const weightedScore = totalWeight ? Math.round(weightedSum / totalWeight) : undefined;
  const overallConfidence = deriveLowestConfidence(
    scoredDimensions.flatMap((dimension) =>
      dimension.claimsUsed.flatMap((claimId) =>
        Object.values(companyClaimsByField)
          .flat()
          .filter((claim) => claim.id === claimId),
      ),
    ),
  );

  return {
    scorecardId: scorecardConfig.id,
    scoredDimensions: scoredDimensions.length,
    totalDimensions: scorecardConfig.dimensions.length,
    weightedScore,
    confidence: overallConfidence,
    classification: evaluateAnalystView({
      bankabilityScore: scorecardConfig.id === "bankability" ? weightedScore : undefined,
      ventureScore:
        scorecardConfig.id === "venture_scalability" ? weightedScore : undefined,
      confidence: overallConfidence,
      scoredDimensions: scoredDimensions.length,
    }),
    dimensions: dimensionResults,
  };
}
