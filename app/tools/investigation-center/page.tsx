import type { Metadata } from "next";
import { InvestigationCenter } from "@/components/investigation-center";

export const metadata: Metadata = {
  title: "Investigation Center – SafeSignal",
  description: "Organise digital evidence, record findings, review timelines and export a preliminary cyber incident report locally.",
  alternates: { canonical: "/tools/investigation-center" },
};

export default function Page() {
  return <InvestigationCenter />;
}
