import { Scorecard } from "../../../lib/scoring/scoringTypes";

function simpleDimensionScore(params: {
  prioritizedFields: string[];
  claimsByField: Record<string, { id: string; evidenceType: string }[]>;
  baseScore: number;
  upliftPerField: number;
  cap?: number;
}) {
  const matchedClaims = params.prioritizedFields.flatMap(
    (field) => params.claimsByField[field] ?? [],
  );

  const usable = matchedClaims.filter((claim) => claim.evidenceType !== "missing");
  if (!usable.length) return null;

  const score = Math.min(
    params.cap ?? 95,
    params.baseScore + usable.length * params.upliftPerField,
  );

  return {
    score,
    claimsUsed: usable.map((claim) => claim.id),
    explanation: `Scored from ${usable.length} evidence-backed claim(s) across required fields.`,
  };
}

export const scorecards: Scorecard[] = [
  {
    id: "bankability",
    label: "Bankability Score",
    purpose:
      "Estimate suitability for debt, project finance, DFI capital, grants, RBF, and blended structures.",
    dimensions: [
      {
        id: "cashflow_quality",
        label: "Cashflow Quality",
        description: "Stability and quality of repayment/collection signals.",
        weight: 0.2,
        evidenceFieldsBySubsector: {
          paygo: ["repayment_rate", "default_rate", "customer_count"],
          mini_grid: ["connection_count", "customer_count", "major_partnerships"],
        },
        evaluate: ({ company, claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields:
              company.subsectorId === "paygo"
                ? ["repayment_rate", "default_rate", "customer_count"]
                : ["connection_count", "customer_count", "major_partnerships"],
            claimsByField,
            baseScore: 45,
            upliftPerField: 12,
          }),
      },
      {
        id: "portfolio_scale",
        label: "Portfolio Scale",
        description: "Installed base and service footprint.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          paygo: ["customer_count", "operating_countries"],
          mini_grid: ["mini_grid_site_count", "connection_count", "operating_countries"],
        },
        evaluate: ({ company, claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields:
              company.subsectorId === "paygo"
                ? ["customer_count", "operating_countries"]
                : ["mini_grid_site_count", "connection_count", "operating_countries"],
            claimsByField,
            baseScore: 50,
            upliftPerField: 10,
          }),
      },
      {
        id: "capital_access",
        label: "Capital Access",
        description: "Ability to attract diverse lenders/investors.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          default: ["funding_amount", "investor_names", "lenders", "dfi_participation"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["funding_amount", "investor_names", "lenders", "dfi_participation"],
            claimsByField,
            baseScore: 52,
            upliftPerField: 9,
          }),
      },
      {
        id: "execution_delivery",
        label: "Execution & Delivery",
        description: "Evidence of deployment and delivery capability.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          paygo: ["major_partnerships", "operating_countries"],
          mini_grid: ["mini_grid_site_count", "major_partnerships", "operating_countries"],
        },
        evaluate: ({ company, claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields:
              company.subsectorId === "paygo"
                ? ["major_partnerships", "operating_countries"]
                : ["mini_grid_site_count", "major_partnerships", "operating_countries"],
            claimsByField,
            baseScore: 48,
            upliftPerField: 10,
          }),
      },
      {
        id: "blended_fit",
        label: "Blended-Finance Fit",
        description: "Suitability for concessional + commercial capital stacks.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          default: ["dfi_participation", "likely_capital_stack_fit", "lenders"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["dfi_participation", "likely_capital_stack_fit", "lenders"],
            claimsByField,
            baseScore: 47,
            upliftPerField: 13,
          }),
      },
      {
        id: "regulatory_operability",
        label: "Regulatory Operability",
        description: "Signals that the model can operate in regulated environments.",
        weight: 0.1,
        evidenceFieldsBySubsector: {
          default: ["operating_countries", "major_partnerships"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["operating_countries", "major_partnerships"],
            claimsByField,
            baseScore: 50,
            upliftPerField: 10,
          }),
      },
      {
        id: "data_quality",
        label: "Data Quality",
        description: "Density and quality of verified evidence.",
        weight: 0.1,
        evidenceFieldsBySubsector: {
          default: ["funding_date", "funding_amount", "investor_names", "operating_countries"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["funding_date", "funding_amount", "investor_names", "operating_countries"],
            claimsByField,
            baseScore: 40,
            upliftPerField: 12,
          }),
      },
    ],
  },
  {
    id: "venture_scalability",
    label: "Venture Scalability Score",
    purpose: "Estimate potential suitability for VC and growth equity pathways.",
    dimensions: [
      {
        id: "growth_signal",
        label: "Growth Signal",
        description: "Expansion and adoption momentum indicators.",
        weight: 0.2,
        evidenceFieldsBySubsector: {
          default: ["customer_count", "operating_countries", "expansion_potential"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["customer_count", "operating_countries", "expansion_potential"],
            claimsByField,
            baseScore: 50,
            upliftPerField: 12,
          }),
      },
      {
        id: "unit_economics_proxy",
        label: "Unit Economics Proxy",
        description: "Repayment, default, and customer quality proxies.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          paygo: ["repayment_rate", "default_rate", "customer_count"],
          mini_grid: ["connection_count", "customer_count"],
        },
        evaluate: ({ company, claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields:
              company.subsectorId === "paygo"
                ? ["repayment_rate", "default_rate", "customer_count"]
                : ["connection_count", "customer_count"],
            claimsByField,
            baseScore: 42,
            upliftPerField: 13,
          }),
      },
      {
        id: "market_position",
        label: "Market Position",
        description: "Competitive positioning and strategic relevance.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          default: ["market_positioning", "major_partnerships"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["market_positioning", "major_partnerships"],
            claimsByField,
            baseScore: 45,
            upliftPerField: 14,
          }),
      },
      {
        id: "capital_market_signal",
        label: "Capital Market Signal",
        description: "Evidence of venture/growth investor appetite.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          default: ["funding_amount", "funding_date", "investor_names", "likely_investor_fit"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["funding_amount", "funding_date", "investor_names", "likely_investor_fit"],
            claimsByField,
            baseScore: 48,
            upliftPerField: 11,
          }),
      },
      {
        id: "scalability_model",
        label: "Scalability Model",
        description: "Business model repeatability and operational leverage.",
        weight: 0.15,
        evidenceFieldsBySubsector: {
          default: ["business_model", "operating_countries", "customer_type"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["business_model", "operating_countries", "customer_type"],
            claimsByField,
            baseScore: 50,
            upliftPerField: 10,
          }),
      },
      {
        id: "execution_velocity",
        label: "Execution Velocity",
        description: "Signals of sustained implementation capacity.",
        weight: 0.1,
        evidenceFieldsBySubsector: {
          default: ["major_partnerships", "funding_date", "operating_countries"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["major_partnerships", "funding_date", "operating_countries"],
            claimsByField,
            baseScore: 45,
            upliftPerField: 10,
          }),
      },
      {
        id: "evidence_depth",
        label: "Evidence Depth",
        description: "Whether there is enough credible evidence to underwrite a growth thesis.",
        weight: 0.1,
        evidenceFieldsBySubsector: {
          default: ["funding_amount", "investor_names", "operating_countries", "customer_count"],
        },
        evaluate: ({ claimsByField }) =>
          simpleDimensionScore({
            prioritizedFields: ["funding_amount", "investor_names", "operating_countries", "customer_count"],
            claimsByField,
            baseScore: 40,
            upliftPerField: 12,
          }),
      },
    ],
  },
];
