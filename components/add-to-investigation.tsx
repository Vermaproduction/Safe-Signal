"use client";

type Props = {
  label: string;
  kind: string;
  source: string;
  indicator?: string;
  notes: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  sha256?: string;
};

export function AddToInvestigationButton(props: Props) {
  function save() {
    try {
      localStorage.setItem("safesignal-investigation-pending-v1", JSON.stringify({
        ...props,
        createdAt: new Date().toISOString()
      }));
      window.location.assign("/tools/investigation-center?import=latest");
    } catch {
      window.alert("Could not prepare this finding in browser storage. Export or clear unused browser data and try again.");
    }
  }
  return <button className="button button-primary no-print" type="button" onClick={save}>Add result to Investigation Center</button>;
}
