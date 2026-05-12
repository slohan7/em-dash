import { Claim } from "@/lib/claims/claimTypes";
import { ClaimList } from "@/components/claims/ClaimList";

export function SourceBackedFacts({ claims }: { claims: Claim[] }) {
  return (
    <section>
      <h2>Source-backed facts</h2>
      <ClaimList claims={claims} />
    </section>
  );
}
