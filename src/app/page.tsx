import type { Metadata } from "next";
import GlobeView from "@/components/globe/GlobeView";

export const metadata: Metadata = {
  title: "Frontier Signal OS",
  description: "Interactive investment globe — explore companies by country.",
};

export default function HomePage() {
  return <GlobeView />;
}
