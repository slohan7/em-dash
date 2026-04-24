import { ConfidenceLevel } from "../../lib/claims/claimTypes";

const COLORS: Record<ConfidenceLevel, string> = {
  high: "#166534",
  medium: "#a16207",
  low: "#991b1b",
};

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  return (
    <span
      style={{
        padding: "2px 8px",
        borderRadius: 999,
        color: "white",
        background: COLORS[confidence],
        fontSize: 12,
      }}
    >
      {confidence} confidence
    </span>
  );
}
