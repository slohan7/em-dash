import { AnalystView, Claim, Company, ConfidenceLevel } from "@/lib/claims/claimTypes";

export interface DimensionEvaluation {
  score: number;
  claimsUsed: string[];
  explanation: string;
}

export interface ScoreDimension {
  id: string;
  label: string;
  description: string;
  weight: number;
  evidenceFieldsBySubsector: Record<string, string[]>;
  evaluate: (params: {
    company: Company;
    claimsByField: Record<string, Claim[]>;
    subsectorId: string;
  }) => DimensionEvaluation | null;
}

export interface Scorecard {
  id: "bankability" | "venture_scalability";
  label: string;
  purpose: string;
  dimensions: ScoreDimension[];
}

export interface DimensionScoreResult {
  dimensionId: string;
  label: string;
  weight: number;
  status: "scored" | "not_scored";
  score?: number;
  confidence: ConfidenceLevel;
  claimsUsed: string[];
  explanation: string;
}

export interface ScoreResult {
  scorecardId: Scorecard["id"];
  scoredDimensions: number;
  totalDimensions: number;
  weightedScore?: number;
  confidence: ConfidenceLevel;
  classification: AnalystView["value"];
  dimensions: DimensionScoreResult[];
}

export interface ScoreCompanyInput {
  company: Company;
  claimsMap: Record<string, Record<string, Claim[]>>;
  scorecardConfig: Scorecard;
  subsectorConfig?: Record<string, unknown>;
}
