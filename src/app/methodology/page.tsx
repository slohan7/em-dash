import { EVIDENCE_POLICY_TEXT, TIER_ONE_FIELDS } from "../../lib/claims/evidencePolicy";

export default function MethodologyPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Methodology</h1>
      <h2>Evidence policy</h2>
      <pre style={{ whiteSpace: "pre-wrap", background: "#f8fafc", padding: 12 }}>
        {EVIDENCE_POLICY_TEXT}
      </pre>
      <h2>Tier 1 required fields</h2>
      <ul>
        {TIER_ONE_FIELDS.map((field) => (
          <li key={field}>{field}</li>
        ))}
      </ul>
      <h2>Scoring approach</h2>
      <p>
        Bankability and Venture Scalability are scored separately. Dimensions without usable
        evidence are marked "not scored — insufficient data," and confidence for totals inherits
        the lowest-confidence claim used.
      </p>
      <p>
        Analyst view suggestions are system-generated from thresholds and can be overridden with
        rationale.
      </p>
    </main>
  );
}
