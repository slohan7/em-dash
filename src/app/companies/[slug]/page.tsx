import { notFound } from "next/navigation";
import { CompanyProfile } from "@/components/company/CompanyProfile";
import { PageNav } from "@/components/layout/PageNav";
import { claims } from "@/data/verticals/africa-energy-access/claims.seed";
import { getCompany } from "@/lib/data/getCompany";
import { buildClaimsMap } from "@/lib/claims/claimUtils";

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const company = getCompany(slug);

  if (!company) {
    notFound();
  }

  const companyClaims = claims.filter((claim) => claim.entityId === company.id);

  return (
    <>
      <PageNav title={company.name} />
      <main style={{ padding: 24 }}>
        <CompanyProfile
          company={company}
          claims={companyClaims}
          claimsMap={buildClaimsMap(claims)}
        />
      </main>
    </>
  );
}
