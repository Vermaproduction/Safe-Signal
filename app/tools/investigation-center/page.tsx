import type { Metadata } from "next";
import { InvestigationCenter } from "@/components/investigation-center";

export const metadata: Metadata = {
  title: "Cyber Investigation Center – Organise Digital Evidence & Case Reports",
  description: "Create a local cyber incident case, organise URL, message, UPI and media evidence, record timestamps and export a preliminary investigation report.",
  keywords: [
    "cyber investigation case management",
    "digital evidence organiser",
    "cyber incident report",
    "evidence timeline",
    "SHA-256 file hash",
    "scam investigation notes",
    "local evidence management",
  ],
  alternates: { canonical: "/tools/investigation-center" },
  openGraph: {
    title: "Digital Kavach Investigation Center | Digital Evidence Workspace",
    description: "Organise digital evidence and checker findings into a local case timeline and preliminary report.",
    url: "/tools/investigation-center",
    type: "website",
  },
};

export default function Page() {
  return (
    <>
      <InvestigationCenter />
      <section className="container content-narrow article-block">
        <h2>Organise digital evidence in one case</h2>
        <p>The Digital Kavach Investigation Center is a browser-local workspace for recording incident details, source information, observed timestamps, file fingerprints and findings from the Digital Kavach checkers. It helps keep notes and evidence references together during an initial review.</p>
        <h2>What the case workspace can do</h2>
        <ul>
          <li>Create a case and record its category, status and incident context.</li>
          <li>Add URL, message, UPI screenshot, image and video checker findings.</li>
          <li>Calculate a SHA-256 fingerprint for a selected file in the browser without uploading the file.</li>
          <li>Review a timeline based on timestamps entered by the user and export a JSON backup or printable report.</li>
        </ul>
        <h2>Privacy and forensic limitations</h2>
        <p>Case records are stored in this browser's local storage. They are not synchronised to an account or cloud database. Browser storage is not tamper-proof and may be cleared, so export a backup if you need to preserve your notes. A SHA-256 hash identifies exact file bytes; it does not prove who created a file or whether its contents are true.</p>
        <p>This is an evidence organisation and preliminary triage aid, not a certified digital forensic service, legal opinion or law-enforcement investigation system. Verify important findings independently and preserve original evidence.</p>
      </section>
    </>
  );
}
