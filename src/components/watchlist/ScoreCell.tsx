export function ScoreCell({
  score,
  confidence,
}: {
  score?: number;
  confidence: string;
}) {
  if (score === undefined) {
    return <span>Not scored — insufficient data</span>;
  }

  return (
    <span>
      {score} ({confidence})
    </span>
  );
}
