import { AnalystView } from "../../lib/claims/claimTypes";

export function AnalystViewBadge({ analystView }: { analystView: AnalystView }) {
  return (
    <span style={{ padding: "4px 8px", border: "1px solid #ccc", borderRadius: 8 }}>
      {analystView.value}
      {analystView.source === "analyst_override" ? " (overridden)" : ""}
    </span>
  );
}
