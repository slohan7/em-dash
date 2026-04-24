import { Source } from "../../lib/claims/claimTypes";

export function SourceLink({ source }: { source?: Source }) {
  if (!source) return <span>Source unavailable</span>;

  return (
    <a href={source.url} target="_blank" rel="noreferrer">
      {source.publisher} — {source.title}
    </a>
  );
}
