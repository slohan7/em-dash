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

export type AssetClass =
  | "private_equity"
  | "public_equity"
  | "sovereign_bond"
  | "corporate_bond"
  | "etf_fund"
  | "emerging_market";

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
  iso2: string;
}

export interface CountryLegislation {
  summary?: string;
  keyPolicies?: string[];
  lastUpdated?: string;
}

export interface CountryProfile {
  countryId: Country["id"];
  iso2: string;
  name: string;
  legislation?: CountryLegislation;
  capitalAvailability?: string;
  aiRegulation?: string;
  notes?: string;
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
  hqCountryId?: Country["id"];
  primaryMarketGeography?: Country["id"];
  foundedYear?: number;
  website?: string;
  description: string;
  criteriaFields?: Record<string, CompanyCriteriaFieldValue>;
  analystViewOverride?: AnalystView;
}

export interface CompanyCriteriaFieldValue {
  value: string;
  confidence: ConfidenceLevel;
  notes?: string;
}

export interface PublicEquity {
  id: string;
  name: string;
  ticker: string;
  exchange: string;
  countryIso2: string;
  sector: string;
  subsector?: string;
  marketCapUsd?: number;
  description: string;
  website?: string;
  analystNotes?: string;
  tags?: string[];
}

export type BondType = "sovereign" | "corporate" | "municipal" | "supranational";

export interface Bond {
  id: string;
  name: string;
  isin?: string;
  issuerName: string;
  issuerCountryIso2: string;
  bondType: BondType;
  couponPct?: number;
  maturityDate?: string;
  currency: string;
  faceValueUsd?: number;
  moodyRating?: string;
  spRating?: string;
  fitchRating?: string;
  analystNotes?: string;
  tags?: string[];
}

export type FundStructure = "etf" | "mutual_fund" | "closed_end" | "interval_fund";

export interface Fund {
  id: string;
  name: string;
  ticker?: string;
  exchange?: string;
  fundStructure: FundStructure;
  focusRegions: string[];
  focusSectors?: string[];
  aumUsd?: number;
  expenseRatioPct?: number;
  description: string;
  website?: string;
  analystNotes?: string;
  tags?: string[];
}

export interface EmergingMarketData {
  countryIso2: string;
  sovereignRating?: { moodys?: string; sp?: string; fitch?: string };
  cdsSpreadsXY?: Array<{ date: string; spreadBps: number }>;
  currencyCode?: string;
  inflationPct?: number;
  gdpGrowthPct?: number;
  debtToGdpPct?: number;
  fxRegime?: string;
  imfProgramActive?: boolean;
  notes?: string;
  lastUpdated?: string;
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
