import { AnalystView } from "@/lib/claims/claimTypes";

const VIEW_STYLES: Record<
  AnalystView["value"],
  { bg: string; color: string; border: string }
> = {
  "Blended-finance candidate": {
    bg: "#122116",
    color: "#3fb950",
    border: "#1a3a20",
  },
  "VC-watch": {
    bg: "#111827",
    color: "#58a6ff",
    border: "#1a2f4a",
  },
  "Bankability-watch": {
    bg: "#1f1700",
    color: "#d29922",
    border: "#332700",
  },
  "Watch but insufficient data": {
    bg: "#1a1a2e",
    color: "#8b949e",
    border: "#30363d",
  },
  "Pass for now": {
    bg: "#200d0d",
    color: "#f85149",
    border: "#3d1515",
  },
};

export function AnalystViewBadge({ analystView }: { analystView: AnalystView }) {
  const s = VIEW_STYLES[analystView.value];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 9px",
        borderRadius: 6,
        border: `1px solid ${s.border}`,
        background: s.bg,
        fontSize: 11,
        fontWeight: 600,
        color: s.color,
        letterSpacing: "0.02em",
        whiteSpace: "nowrap",
      }}
    >
      {analystView.value}
      {analystView.source === "analyst_override" && (
        <span
          style={{
            fontSize: 9,
            opacity: 0.7,
            fontWeight: 400,
          }}
        >
          ✎
        </span>
      )}
    </span>
  );
}
