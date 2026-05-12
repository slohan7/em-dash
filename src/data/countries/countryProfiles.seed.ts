import { CountryProfile } from "@/lib/claims/claimTypes";

export const countryProfiles: CountryProfile[] = [
  {
    countryId: "kenya",
    iso2: "KE",
    name: "Kenya",
    legislation: {
      summary:
        "Energy Act 2019 consolidated the regulatory framework for generation, transmission, distribution and retail. EPRA is the primary regulator. Net-metering guidelines and a mini-grid framework are in effect.",
      keyPolicies: [
        "Energy Act 2019",
        "Kenya Renewable Energy Feed-In Tariffs Policy (FiT)",
        "Mini-Grid Regulations 2018",
        "Net Metering Regulations 2012",
      ],
      lastUpdated: "2024-01",
    },
    capitalAvailability:
      "Active DFI presence: IFC, AFC, EDCF, and SEFA all active in mini-grid and PAYGo. Nairobi is a regional hub for blended-finance structuring. LMDF and SunFunder active on debt side.",
    aiRegulation:
      "No sector-specific AI regulation as of 2024. Kenya's Data Protection Act 2019 applies to data-driven fintech and credit-scoring models.",
    notes:
      "Kenya is the most mature off-grid market in Sub-Saharan Africa. M-KOPA originated here; strong agent-network infrastructure underpins PAYGo adoption.",
  },
  {
    countryId: "nigeria",
    iso2: "NG",
    name: "Nigeria",
    legislation: {
      summary:
        "Electricity Act 2023 liberalised the sector and enables state-level electricity markets. Rural Electrification Agency (REA) administers the Rural Electrification Fund (REF) and NESP. Mini-grid regulations are NERC-governed.",
      keyPolicies: [
        "Electricity Act 2023",
        "Rural Electrification Fund (REF)",
        "Nigeria Electrification Project (NESP) / NEP2",
        "NERC Mini-Grid Regulations 2016 (revised 2021)",
        "Net Metering Guidelines 2015",
      ],
      lastUpdated: "2024-03",
    },
    capitalAvailability:
      "Largest addressable off-grid population in Africa. REF provides concessional grants and results-based finance. AfDB, World Bank (NEP2), and USAID active. FX risk is the primary investor concern post-naira float.",
    aiRegulation:
      "Nigeria Data Protection Act 2023 established NDPC as regulator. No AI-specific framework; FinTech credit models are subject to CBN guidance.",
    notes:
      "Nigeria's off-grid market is the largest in Africa by addressable population (~90 M unelectrified). FX volatility and grid tariff reform are key near-term variables for bankability assessment.",
  },
];
