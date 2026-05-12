import type { Metadata } from "next";
import {
  EVIDENCE_POLICY_TEXT,
  TIER_ONE_FIELDS,
  TIER_TWO_FIELDS,
  TIER_THREE_FIELDS,
} from "@/lib/claims/evidencePolicy";
import { PageNav } from "@/components/layout/PageNav";

export const metadata: Metadata = {
  title: "Criteria · Frontier Signal OS",
};

// ─── Shared design tokens ────────────────────────────────────────────────────
const CARD: React.CSSProperties = {
  background: "#161b22",
  border: "1px solid #30363d",
  borderRadius: 10,
  padding: "24px 28px",
  marginBottom: 20,
};

const SECTION_LABEL: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: "#6e7681",
  marginBottom: 16,
  marginTop: 0,
};

const BODY: React.CSSProperties = {
  fontSize: 13,
  color: "#8b949e",
  lineHeight: 1.75,
  margin: 0,
};

// ─── Policy text parser ──────────────────────────────────────────────────────
function parsePolicyText(text: string) {
  const sections: { title: string; bullets: string[] }[] = [];
  let current: { title: string; bullets: string[] } | null = null;

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (!line.startsWith("-")) {
      if (current) sections.push(current);
      current = { title: line, bullets: [] };
    } else {
      current?.bullets.push(line.slice(1).trim());
    }
  }
  if (current) sections.push(current);
  return sections;
}

// ─── Field tag ───────────────────────────────────────────────────────────────
function FieldTag({
  name,
  color,
  bg,
}: {
  name: string;
  color: string;
  bg: string;
}) {
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 11,
        fontWeight: 500,
        fontFamily: "ui-monospace, 'Cascadia Code', Menlo, monospace",
        color,
        background: bg,
        border: `1px solid ${color}22`,
        borderRadius: 5,
        padding: "3px 8px",
        margin: "3px 4px 3px 0",
        letterSpacing: "0.02em",
      }}
    >
      {name}
    </span>
  );
}

function CriteriaAccordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details open={defaultOpen} style={CARD}>
      <summary
        style={{
          ...SECTION_LABEL,
          marginBottom: 0,
          cursor: "pointer",
          listStyle: "none",
        }}
      >
        {title}
      </summary>
      <div style={{ marginTop: 18 }}>{children}</div>
    </details>
  );
}

function MetricList({ metrics }: { metrics: string[] }) {
  return (
    <div>
      {metrics.map((metric) => (
        <FieldTag key={metric} name={metric} color="#58a6ff" bg="#111827" />
      ))}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function CriteriaPage() {
  const policySections = parsePolicyText(EVIDENCE_POLICY_TEXT);

  return (
    <div style={{ minHeight: "100vh", background: "#0d1117" }}>
      <PageNav title="Criteria" />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "36px 28px 64px" }}>
        {/* Page header */}
        <div style={{ marginBottom: 32 }}>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 24,
              fontWeight: 700,
              color: "#e6edf3",
              letterSpacing: "-0.01em",
            }}
          >
            Criteria
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "#8b949e", lineHeight: 1.6 }}>
            How claims are collected, weighted, and translated into scores and analyst views.
          </p>
        </div>

        {/* Evidence policy */}
        <div style={CARD}>
          <h2 style={SECTION_LABEL}>Evidence Policy</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {policySections.map((section) => (
              <div key={section.title}>
                <p
                  style={{
                    margin: "0 0 8px",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#e6edf3",
                  }}
                >
                  {section.title}
                </p>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {section.bullets.map((bullet, i) => (
                    <li
                      key={i}
                      style={{
                        ...BODY,
                        marginBottom: i < section.bullets.length - 1 ? 4 : 0,
                      }}
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Field tiers */}
        <div style={CARD}>
          <h2 style={SECTION_LABEL}>Field Tiers</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 24,
            }}
          >
            {/* Tier 1 */}
            <div>
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#3fb950",
                  letterSpacing: "0.04em",
                }}
              >
                Tier 1 — Required
              </p>
              <p
                style={{
                  ...BODY,
                  fontSize: 11,
                  marginBottom: 10,
                }}
              >
                Must have explicit source support or be recorded as missing.
              </p>
              <div>
                {TIER_ONE_FIELDS.map((f) => (
                  <FieldTag key={f} name={f} color="#3fb950" bg="#122116" />
                ))}
              </div>
            </div>

            {/* Tier 2 */}
            <div>
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#d29922",
                  letterSpacing: "0.04em",
                }}
              >
                Tier 2 — Analyst Estimate
              </p>
              <p
                style={{
                  ...BODY,
                  fontSize: 11,
                  marginBottom: 10,
                }}
              >
                May be analyst estimates; must include notes.
              </p>
              <div>
                {TIER_TWO_FIELDS.map((f) => (
                  <FieldTag key={f} name={f} color="#d29922" bg="#1f1700" />
                ))}
              </div>
            </div>

            {/* Tier 3 */}
            <div>
              <p
                style={{
                  margin: "0 0 10px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#8b949e",
                  letterSpacing: "0.04em",
                }}
              >
                Tier 3 — Judgment
              </p>
              <p
                style={{
                  ...BODY,
                  fontSize: 11,
                  marginBottom: 10,
                }}
              >
                Analyst judgment; transparent rationale required.
              </p>
              <div>
                {TIER_THREE_FIELDS.map((f) => (
                  <FieldTag key={f} name={f} color="#8b949e" bg="#161b22" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scoring approach */}
        <div style={CARD}>
          <h2 style={SECTION_LABEL}>Scoring Approach</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              {
                title: "Dual scorecards",
                body: "Bankability and Venture Scalability are scored independently. A company can be a strong blended-finance candidate while being a poor VC target, or vice versa — the two scores are never averaged.",
              },
              {
                title: "Confidence inheritance",
                body: "Any score inherits the lowest confidence among the claims used to compute it. A single low-confidence claim in a dimension pulls the entire score's confidence to Low. This propagates to the analyst view suggestion.",
              },
              {
                title: "Missing data handling",
                body: 'Dimensions without usable evidence are marked "not scored — insufficient data" and excluded from the weighted total. Companies with fewer than 4 scored dimensions receive a "Watch but insufficient data" view regardless of raw score.',
              },
              {
                title: "Analyst view overrides",
                body: "System-generated views can be overridden by an analyst with a written rationale. Overridden views are flagged with ✎ in the criteria table. Override rationale is stored alongside the claim and versioned.",
              },
            ].map(({ title, body }) => (
              <div
                key={title}
                style={{
                  display: "flex",
                  gap: 16,
                  paddingBottom: 16,
                  borderBottom: "1px solid #21262d",
                }}
              >
                <div
                  style={{
                    width: 3,
                    flexShrink: 0,
                    borderRadius: 2,
                    background: "#3fb950",
                    alignSelf: "stretch",
                    minHeight: 16,
                  }}
                />
                <div>
                  <p
                    style={{
                      margin: "0 0 5px",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#e6edf3",
                    }}
                  >
                    {title}
                  </p>
                  <p style={BODY}>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <CriteriaAccordion title="Private Equity Criteria" defaultOpen>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 24,
              marginBottom: 18,
            }}
          >
            <div>
              <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: "#3fb950" }}>
                Tier 1 Required
              </p>
              {TIER_ONE_FIELDS.map((f) => (
                <FieldTag key={f} name={f} color="#3fb950" bg="#122116" />
              ))}
            </div>
            <div>
              <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: "#d29922" }}>
                Tier 2 Analyst Estimate
              </p>
              {TIER_TWO_FIELDS.map((f) => (
                <FieldTag key={f} name={f} color="#d29922" bg="#1f1700" />
              ))}
            </div>
            <div>
              <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: "#8b949e" }}>
                Tier 3 Judgment
              </p>
              {TIER_THREE_FIELDS.map((f) => (
                <FieldTag key={f} name={f} color="#8b949e" bg="#161b22" />
              ))}
            </div>
          </div>
          <p style={BODY}>
            Private companies are scored on separate Bankability and Venture Scalability
            scorecards. Missing evidence is excluded from weighted totals, and confidence
            inherits from the lowest-confidence claim used.
          </p>
        </CriteriaAccordion>

        <CriteriaAccordion title="Public Equity Criteria">
          <MetricList
            metrics={[
              "P/E",
              "EV/EBITDA",
              "revenue growth",
              "free cash flow yield",
              "insider ownership",
              "analyst consensus",
            ]}
          />
          <p style={{ ...BODY, marginTop: 12 }}>
            Listed equities are framed around valuation, growth durability, cash generation,
            ownership alignment, and consensus risk.
          </p>
        </CriteriaAccordion>

        <CriteriaAccordion title="Bond Criteria">
          <MetricList
            metrics={[
              "yield to maturity",
              "duration",
              "credit spread over benchmark",
              "coverage ratio",
              "debt/EBITDA",
              "covenant quality",
            ]}
          />
          <p style={{ ...BODY, marginTop: 12 }}>
            Fixed-income analysis emphasizes compensation for duration, credit risk,
            structural protections, refinancing risk, and issuer fundamentals.
          </p>
        </CriteriaAccordion>

        <CriteriaAccordion title="Fund Criteria">
          <MetricList
            metrics={[
              "AUM trend",
              "tracking error",
              "manager tenure",
              "rolling 3Y performance vs benchmark",
              "carbon intensity score",
            ]}
          />
          <p style={{ ...BODY, marginTop: 12 }}>
            Fund review focuses on scale, implementation quality, fees, benchmark fit,
            manager continuity, and portfolio externalities.
          </p>
        </CriteriaAccordion>

        <CriteriaAccordion title="Emerging Market Criteria">
          <MetricList
            metrics={[
              "IMF Article IV rating",
              "FX reserve coverage",
              "current account balance",
              "political risk score",
              "ease of doing business rank",
            ]}
          />
          <p style={{ ...BODY, marginTop: 12 }}>
            EM macro review emphasizes external vulnerability, policy credibility,
            sovereign balance sheet resilience, political risk, and business climate.
          </p>
        </CriteriaAccordion>
      </div>
    </div>
  );
}
