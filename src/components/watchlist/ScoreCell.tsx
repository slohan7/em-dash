import { ConfidenceLevel } from "@/lib/claims/claimTypes";

const SCORE_COLOR = (score: number) =>
  score >= 70 ? "#3fb950" : score >= 55 ? "#d29922" : "#f85149";

const CONFIDENCE_OPACITY: Record<ConfidenceLevel, number> = {
  high: 1,
  medium: 0.75,
  low: 0.5,
};

const CONFIDENCE_LABEL: Record<ConfidenceLevel, string> = {
  high: "H",
  medium: "M",
  low: "L",
};

export function ScoreCell({
  score,
  confidence,
}: {
  score?: number;
  confidence: ConfidenceLevel;
}) {
  if (score === undefined) {
    return (
      <span style={{ fontSize: 11, color: "#6e7681", fontStyle: "italic" }}>
        Insufficient data
      </span>
    );
  }

  const color = SCORE_COLOR(score);
  const opacity = CONFIDENCE_OPACITY[confidence];

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {/* Bar */}
      <div
        style={{
          width: 48,
          height: 3,
          background: "#21262d",
          borderRadius: 2,
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: `${score}%`,
            height: "100%",
            background: color,
            opacity,
            borderRadius: 2,
          }}
        />
      </div>
      {/* Numeric */}
      <span
        style={{
          fontSize: 14,
          fontWeight: 700,
          color,
          opacity,
          fontVariantNumeric: "tabular-nums",
          minWidth: 24,
        }}
      >
        {score}
      </span>
      {/* Confidence chip */}
      <span
        style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.06em",
          color: "#6e7681",
          background: "#21262d",
          borderRadius: 3,
          padding: "1px 5px",
          opacity,
        }}
      >
        {CONFIDENCE_LABEL[confidence]}
      </span>
    </div>
  );
}
