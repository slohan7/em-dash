import { Company } from "../../lib/claims/claimTypes";

export function CompanySnapshot({ company }: { company: Company }) {
  return (
    <section>
      <h1>{company.name}</h1>
      <p>{company.description}</p>
      <p>
        Subsector: <strong>{company.subsectorId}</strong>
      </p>
      <p>
        Countries in scope: <strong>{company.countryIds.join(", ")}</strong>
      </p>
    </section>
  );
}
