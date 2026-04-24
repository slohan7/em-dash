import { WatchlistTable } from "../../components/watchlist/WatchlistTable";
import { companies } from "../../data/verticals/africa-energy-access/companies.seed";
import { claims } from "../../data/verticals/africa-energy-access/claims.seed";

export default function WatchlistPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Watchlist</h1>
      <p>Companies are not force-ranked when evidence is missing.</p>
      <WatchlistTable companies={companies} claims={claims} />
    </main>
  );
}
