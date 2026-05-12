import { CountryProfile } from "@/lib/claims/claimTypes";

export const stateProfiles: CountryProfile[] = [
  {
    countryId: "us-ca",
    iso2: "US-CA",
    name: "California",
    legislation: {
      summary:
        "CPUC regulates investor-owned utilities. AB 205 (2022) restructured net energy metering into NEM 3.0. SB 100 mandates 100% clean electricity by 2045. CARB's Advanced Clean Cars II requires 100% ZEV sales by 2035.",
      keyPolicies: [
        "SB 100 — 100% clean electricity by 2045",
        "NEM 3.0 (AB 205) — successor net metering tariff",
        "SGIP — Self-Generation Incentive Program (storage)",
        "AB 2511 — Community solar expansion",
        "CARB Advanced Clean Cars II",
      ],
      lastUpdated: "2024-06",
    },
    capitalAvailability:
      "Largest clean energy investment market in the US. CPUC's Demand Side Grid Support programme, IOU Green Tariff programmes, and CDTFA LCFS credits are active. CalCEF and CPCFA provide early-stage capital. Strong VC ecosystem (Bay Area / LA).",
    aiRegulation:
      "AB 2013 (2024) requires transparency for training data used by AI systems. SB 942 mandates disclosure for AI-generated content. CPPA enforces CCPA/CPRA; draft ADMT regulations pending. CALPIA pilot on AI procurement guidelines in progress.",
    notes:
      "Largest US state economy. Leads nation in distributed solar, BESS deployments, and ZEV adoption. High permitting costs and NEM 3.0 transition have slowed residential rooftop solar; C&I and utility-scale remain strong.",
  },
  {
    countryId: "us-tx",
    iso2: "US-TX",
    name: "Texas",
    legislation: {
      summary:
        "ERCOT operates the Texas grid, one of the only fully deregulated wholesale markets in North America. PUC Texas is the state regulator. SB 2 and HB 1500 (2023) introduced new dispatchable generation requirements following Winter Storm Uri.",
      keyPolicies: [
        "SB 2 (2023) — Performance credit mechanism for dispatchable capacity",
        "HB 1500 (2023) — ERCOT market redesign",
        "Texas Renewable Energy Zones (CREZ) — transmission for wind/solar",
        "Property tax exemption for renewable energy devices",
      ],
      lastUpdated: "2024-04",
    },
    capitalAvailability:
      "Second-largest clean energy investment market. ERCOT's energy-only market creates merchant risk but also upside. Texas Economic Development Act (Chapter 313 successor) offers local tax abatements. Strong private equity and infrastructure fund presence for utility-scale assets.",
    aiRegulation:
      "No comprehensive state AI law as of 2024. Texas Data Privacy and Security Act (TDPSA, effective July 2024) covers targeted advertising and data sale. No AI-specific regulation; legislature historically business-friendly on tech.",
    notes:
      "Leads the nation in installed wind capacity and is rapidly scaling utility-scale solar. The ERCOT grid's isolation creates unique merchant risk. Post-Uri weatherisation rules are raising CAPEX for new generation.",
  },
  {
    countryId: "us-ny",
    iso2: "US-NY",
    name: "New York",
    legislation: {
      summary:
        "NYSERDA administers state clean energy programs. CLCPA mandates 70% renewable electricity by 2030 and 100% zero-emissions electricity by 2040. PSC regulates utilities. NY-BEST supports battery storage industry.",
      keyPolicies: [
        "CLCPA — Climate Leadership and Community Protection Act (2019)",
        "NY Clean Energy Standard — RECs + ZECs for nuclear",
        "Accelerated Renewable Energy Growth and Community Benefit Act",
        "6 GW energy storage target by 2030",
        "NY Green Bank — state-backed clean energy lender",
      ],
      lastUpdated: "2024-05",
    },
    capitalAvailability:
      "NY Green Bank (now part of NYPA) deploys low-cost debt for clean energy projects. NYSERDA PON programs provide grants and concessional loans. NYC's $4B+ pension funds are active ESG investors. Strong NYC-based infrastructure and impact fund ecosystem.",
    aiRegulation:
      "Local Law 144 (NYC) requires bias audits for automated employment decisions — the most prescriptive US local AI law. State-level AI task force issued recommendations in 2024. Department of State issued AI procurement guidelines. Broader AI legislation pending in Albany.",
    notes:
      "Offshore wind is the largest near-term clean energy investment opportunity; 9 GW contracted offshore wind pipeline. IRA tax credits are accelerating development. NYC building efficiency standards (LL97) are driving large commercial efficiency investment.",
  },
  {
    countryId: "us-wa",
    iso2: "US-WA",
    name: "Washington",
    legislation: {
      summary:
        "Utilities and Transportation Commission (WUTC) regulates IOUs. Clean Energy Transformation Act (CETA, 2019) requires coal-free electricity by 2025 and 100% clean electricity by 2045. Cap-and-Invest program launched 2023.",
      keyPolicies: [
        "CETA — Clean Energy Transformation Act (2019)",
        "Climate Commitment Act — WA Cap-and-Invest (2023)",
        "Clean Fuel Standard — LCFS equivalent, effective 2023",
        "Clean Energy Fund (CEF) — utility infrastructure grants",
      ],
      lastUpdated: "2024-03",
    },
    capitalAvailability:
      "Strong state-backed programs via Dept of Commerce Clean Energy Fund. WSU Energy Program provides rural energy grants. Cap-and-Invest auction revenues recycled into clean energy and equity programs. Microsoft, Amazon, and Boeing supply-chain sustainability investments active.",
    aiRegulation:
      "HB 1513 (2024) establishes guardrails for AI use in consequential decisions. Consumer Protection Act extended to cover algorithmic harms. No comprehensive AI law but SB 5838 AI task force report due 2025.",
    notes:
      "Hydropower provides ~70% of in-state electricity generation — unique low-carbon baseline. Abundant cheap hydropower has attracted data centre and green hydrogen investment. Puget Sound and Columbia River basin are key offshore wind and tidal research zones.",
  },
  {
    countryId: "us-ma",
    iso2: "US-MA",
    name: "Massachusetts",
    legislation: {
      summary:
        "DPU (Dept of Public Utilities) and DOER (Dept of Energy Resources) set clean energy policy. An Act Driving Clean Energy and Offshore Wind (2022) expanded offshore wind procurement and storage targets. Solar SMART replaces SREC programme.",
      keyPolicies: [
        "An Act Driving Clean Energy and Offshore Wind (2022)",
        "Solar SMART program — declining block incentive for solar",
        "1,600 MW long-term energy contract target for offshore wind",
        "SMART Adder for community solar",
        "Mass Save — utility-sponsored efficiency and electrification rebates",
      ],
      lastUpdated: "2024-04",
    },
    capitalAvailability:
      "Clean Energy Center (MassCEC) provides equity, debt, and grant financing. Green Communities program funds municipal efficiency. Strong Boston-based cleantech VC ecosystem. offshore wind supply-chain investment active in New Bedford.",
    aiRegulation:
      "Executive Order from Governor Healey (2023) directs AI adoption within state government. No state AI law; Attorney General office issued guidance on AI and consumer protection. Boston is a leading AI research hub (MIT, Harvard, Broad Institute).",
    notes:
      "Leading offshore wind procurement state — Vineyard Wind 1 and Avangrid Commonwealth Wind represent major near-term investment. High electricity costs (~25 ¢/kWh retail) drive strong demand-side economics for DER.",
  },
  {
    countryId: "us-co",
    iso2: "US-CO",
    name: "Colorado",
    legislation: {
      summary:
        "Colorado PUC regulates Xcel Energy (the dominant IOU). Colorado Renewable Energy Standard requires 30% renewable electricity by 2020 (met). HB 19-1261 set GHG reduction targets. Xcel's Clean Energy Plan was PUC-approved in 2023.",
      keyPolicies: [
        "HB 19-1261 — GHG Pollution Reduction Roadmap",
        "HB 21-1266 — Clean Energy Plan for Xcel Energy",
        "Colorado Energy Office low-interest loan programs",
        "Community Solar Gardens Act",
        "SB 236 (2021) — Building benchmarking and efficiency",
      ],
      lastUpdated: "2024-02",
    },
    capitalAvailability:
      "Colorado Clean Energy Fund (formerly EFCO) and CEDF provide project finance. RAQC air quality grants active on Front Range. Denver and Boulder attract cleantech VC. Strong C&I solar market driven by Xcel's on-bill financing programs.",
    aiRegulation:
      "SB 24-205 (2024) — Colorado AI Act requires risk disclosures and impact assessments for consequential AI decisions; first comprehensive state AI law in the US. DPA and CORA apply to personal data used by AI systems.",
    notes:
      "Front Range wind and solar resources are excellent. Xcel Energy's large IRP creates significant long-term contract opportunities. Colorado is the first state with a comprehensive AI Act (SB 205, 2024) — significant for energy tech companies using ML in grid management.",
  },
  {
    countryId: "us-il",
    iso2: "US-IL",
    name: "Illinois",
    legislation: {
      summary:
        "Illinois Commerce Commission (ICC) regulates ComEd (Exelon) and Ameren. Climate and Equitable Jobs Act (CEJA, 2021) set 100% clean electricity by 2045, created the Illinois Solar for All program, and introduced a 1,000 MW community solar target.",
      keyPolicies: [
        "CEJA — Climate and Equitable Jobs Act (2021)",
        "Illinois Solar for All — LMI community solar",
        "Future Energy Jobs Act (FEJA, 2016) — rooftop solar incentives",
        "Energy Transition Assistance Fund",
        "Long-Term Renewable Resources Procurement Plan (LTRPP)",
      ],
      lastUpdated: "2024-03",
    },
    capitalAvailability:
      "Illinois Finance Authority (IFA) green bonds and clean energy financing. Illinois Clean Energy Community Foundation (ICECF) provides grants. Chicago-area infrastructure funds active (Invenergy, Midwest generation). Strong labor union partnerships required under CEJA.",
    aiRegulation:
      "AI Video Interview Act (2019) — first US state law requiring disclosure of AI in hiring interviews. HB 3773 (2023) proposed broader AI regulation but did not pass. No comprehensive AI law; discussions ongoing in Springfield.",
    notes:
      "CEJA is one of the most ambitious state energy transition laws. Significant equity provisions: 40% of clean energy investments to go to environmental justice communities. Chicago is a tier-2 cleantech hub with growing climate-tech accelerator ecosystem.",
  },
];
