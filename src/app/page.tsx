import Link from "next/link";
import { companies } from "../data/verticals/africa-energy-access/companies.seed";

export default function HomePage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Frontier Signal OS — Phase 1</h1>
      <p>
        Africa Energy Access research architecture with evidence-backed claims and separate
        bankability vs venture scalability scorecards.
      </p>
      <ul>
        <li>
          <Link href="/watchlist">Open watchlist</Link>
        </li>
        <li>
          <Link href="/methodology">Read methodology</Link>
        </li>
      </ul>
      <h2>Seed companies</h2>
      <ul>
        {companies.map((company) => (
          <li key={company.id}>
            <Link href={`/companies/${company.slug}`}>{company.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
