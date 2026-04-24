import { ScoreResult } from "../../lib/scoring/scoringTypes";

export function ScoreBreakdown({ result }: { result: ScoreResult }) {
  return (
    <section>
      <h3>{result.scorecardId}</h3>
      <p>
        Score: {result.weightedScore ?? "Not scored"} | Confidence: {result.confidence}
      </p>
      <ul>
        {result.dimensions.map((dimension) => (
          <li key={dimension.dimensionId}>
            <strong>{dimension.label}</strong>: {dimension.score ?? "Not scored"} —{" "}
            {dimension.explanation}
          </li>
        ))}
      </ul>
    </section>
  );
}
