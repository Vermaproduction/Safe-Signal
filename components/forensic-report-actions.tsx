"use client";

import { useEffect, useState } from "react";

type ReportProps = {
  tool: string;
  title: string;
  verdict: string;
  summary: string;
  findings: Array<{ title: string; detail: string; severity?: string }>;
  evidence?: Array<{ label: string; value: string }>;
  method: string;
  limitations: string[];
  actions: string[];
};

export function ForensicReportActions(props: ReportProps) {
  const [mode, setMode] = useState<"quick" | "detailed" | null>(null);
  const [generatedAt, setGeneratedAt] = useState("");

  useEffect(() => {
    if (!mode) return;
    setGeneratedAt(new Date().toLocaleString());
    const timer = window.setTimeout(() => window.print(), 180);
    const finish = () => setMode(null);
    window.addEventListener("afterprint", finish);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", finish);
    };
  }, [mode]);

  return <>
    <div className="report-actions no-print" aria-label="Export report">
      <strong>Export your result</strong>
      <p>Choose a simple summary or a detailed, shareable evidence report. In the print window, select “Save as PDF”.</p>
      <div className="report-action-buttons">
        <button className="button button-ghost" onClick={() => setMode("quick")}>Quick Report PDF</button>
        <button className="button button-primary" onClick={() => setMode("detailed")}>Request Detailed Forensic PDF ↗</button>
      </div>
    </div>
    {mode && <article className="pdf-report" aria-label="SafeSignal report">
      <header className="pdf-report-header">
        <div className="pdf-brand-mark">S</div>
        <div><div className="pdf-kicker">SAFESIGNAL · DIGITAL SAFETY REPORT</div><h1>{mode === "detailed" ? "Detailed Forensic Review" : "Quick Safety Report"}</h1><p>{props.tool} · Report generated {generatedAt}</p></div>
        <div className="pdf-classification">PRELIMINARY<br/>TECHNICAL REVIEW</div>
      </header>
      <section className="pdf-verdict"><span>ASSESSMENT</span><h2>{props.verdict}</h2><p>{props.summary}</p></section>
      <section><h2>1. Key findings</h2>
        {props.findings.length ? <ul className="pdf-findings">{props.findings.map((f,i)=><li key={i}><b>{f.title}{f.severity ? " · "+f.severity : ""}</b><p>{f.detail}</p></li>)}</ul> : <p>No listed indicators were identified by this check. This is not proof of safety.</p>}
      </section>
      {mode === "detailed" && <>
        <section><h2>2. Evidence and recorded details</h2>
          {props.evidence?.length ? <table className="pdf-evidence"><tbody>{props.evidence.map((e,i)=><tr key={i}><th>{e.label}</th><td>{e.value}</td></tr>)}</tbody></table> : <p>No additional evidence fields were available for this check.</p>}
        </section>
        <section><h2>3. Method used</h2><p>{props.method}</p></section>
        <section><h2>4. Scope and limitations</h2><ul>{props.limitations.map((v,i)=><li key={i}>{v}</li>)}</ul></section>
        <section><h2>5. Recommended next steps</h2><ol>{props.actions.map((v,i)=><li key={i}>{v}</li>)}</ol></section>
        <section><h2>6. Interpretation</h2><p>This document records the checks performed by SafeSignal using the information available in this session. It is a preliminary technical review, not a certified forensic examination, legal opinion, bank confirmation, or proof of identity, intent, fraud, authenticity or compromise. Preserve the original source file/message and obtain independent verification where required.</p></section>
      </>}
      <footer className="pdf-report-footer">
        <div><b>SafeSignal</b><span> · A product by Verma Production</span><br/><a href="https://safe-signal-verma-production.vercel.app">safe-signal-verma-production.vercel.app</a></div>
        <small>Generated locally from the result shown in this browser. Keep original evidence unchanged. Share only with people who need access.</small>
      </footer>
    </article>}
  </>;
}
