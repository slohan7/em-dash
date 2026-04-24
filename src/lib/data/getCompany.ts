import { companies } from "../../data/verticals/africa-energy-access/companies.seed";

export function getCompany(slug: string) {
  return companies.find((company) => company.slug === slug || company.id === slug);
}
