import type { Metadata } from "next";
import GlobeView from "@/components/globe/GlobeView";

export const metadata: Metadata = {
  title: "Globe · Frontier Signal OS",
  description: "Interactive investment globe — explore companies by country.",
};

export default function GlobePage() {
  return <GlobeView />;
}
