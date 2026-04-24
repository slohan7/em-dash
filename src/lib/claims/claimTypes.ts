export type EvidenceType =
  | "verified_primary_source"
  | "verified_secondary_source"
  | "inferred"
  | "analyst_estimate"
  | "missing";

export type ConfidenceLevel = "high" | "medium" | "low";

export type SourceReliability =
  | "primary_official"
  | "primary_press_release"
  | "primary_investor_or_lender"
  | "development_finance_or_multilateral"
  | "industry_report"
  | "credible_secondary_media"
  | "general_secondary_media"
  | "unverified_or_low_quality";

export type EntityType = "company" | "investor" | "funding_round";

export interface Vertical {
  id: string;
  name: string;
  countries: Country[];
  subsectors: Subsector[];
  scorecards: string[];
}

export interface Country {
  id: string;
  name: string;
  iso2: "KE" | "NG";
}

export interface Subsector {
  id: string;
  name: string;
  code: "paygo_solar" | "mini_grid";
}

export interface Company {
  id: string;
  slug: string;
  name: string;
  subsectorId: Subsector["id"];
  countryIds: Country["id"][];
  foundedYear?: number;
  website?: string;
  description: string;
  analystViewOverride?: AnalystView;
}

export interface Investor {
  id: string;
  name: string;
  investorType?: string;
}

export interface FundingRound {
  id: string;
  companyId: Company["id"];
  roundType: string;
  amount?: number;
  currency?: string;
  date?: string;
  investorIds: Investor["id"][];
  lenderIds: Investor["id"][];
  sourceIds: Source["id"][];
}

export interface Source {
  id: string;
  title: string;
  url: string;
  publisher: string;
  publishedDate?: string;
  accessedDate: string;
  reliability: SourceReliability;
  sourceType: "filing" | "press_release" | "website" | "report" | "media";
}

export interface Claim {
  id: string;
  entityType: EntityType;
  entityId: string;
  fieldName: string;
  value: unknown;
  sourceId?: Source["id"];
  evidenceType: EvidenceType;
  confidence: ConfidenceLevel;
  lastVerifiedDate: string;
  notes?: string;
}

export interface AnalystView {
  value:
    | "VC-watch"
    | "Bankability-watch"
    | "Blended-finance candidate"
    | "Watch but insufficient data"
    | "Pass for now";
  source: "system_generated" | "analyst_override";
  overrideRationale?: string;
}
