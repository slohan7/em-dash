import { Company } from "../../../lib/claims/claimTypes";

export const companies: Company[] = [
  {
    id: "m-kopa",
    slug: "m-kopa",
    name: "M-KOPA",
    subsectorId: "paygo",
    countryIds: ["kenya", "nigeria"],
    website: "https://m-kopa.com",
    description: "PAYGo-enabled asset financing platform with significant East and West Africa exposure.",
  },
  {
    id: "husk-power-systems",
    slug: "husk-power-systems",
    name: "Husk Power Systems",
    subsectorId: "mini_grid",
    countryIds: ["nigeria"],
    website: "https://huskpowersystems.com",
    description: "Hybrid mini-grid developer and operator serving peri-urban and rural communities.",
  },
  {
    id: "crossboundary-energy",
    slug: "crossboundary-energy",
    name: "CrossBoundary Energy",
    subsectorId: "mini_grid",
    countryIds: ["kenya", "nigeria"],
    website: "https://crossboundaryenergy.com",
    description: "Commercial and industrial distributed energy investor and operator.",
  },
  {
    id: "sun-king",
    slug: "sun-king-greenlight-planet",
    name: "Sun King / Greenlight Planet",
    subsectorId: "paygo",
    countryIds: ["kenya", "nigeria"],
    website: "https://sunking.com",
    description: "PAYGo solar and appliance financing company operating in multiple African markets.",
  },
  {
    id: "powergen",
    slug: "powergen-renewable-energy",
    name: "PowerGen Renewable Energy",
    subsectorId: "mini_grid",
    countryIds: ["kenya", "nigeria"],
    website: "https://powergen-re.com",
    description: "Distributed utility platform focused on mini-grids and renewable-powered energy services.",
    analystViewOverride: {
      value: "Bankability-watch",
      source: "analyst_override",
      overrideRationale:
        "Recent financing momentum appears stronger than currently reflected by sparse connection-level data.",
    },
  },
];
