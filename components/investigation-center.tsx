"use client";

import { useEffect, useMemo, useState } from "react";

type Evidence = {
  id: string; label: string; kind: string; source: string; observedAt: string;
  timezone: string; indicator: string; notes: string; fileName?: string;
  mimeType?: string; size?: number; sha256?: string; addedAt: string;
};
type CaseRecord = {
  id: string; title: string; category: string; status: "Open" | "Reviewing" | "Closed";
  incidentDate: string; timezone: string; description: string; createdAt: string;
  evidence: Evidence[];
};
const STORAGE_KEY = "digital-kavach-investigation-cases-v1";
const makeId = () => "SS-" + new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14) + "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
const fmt = (value: string) => value ? new Date(value).toLocaleString() : "Not provided";
const bytes = (n?: number) => n == null ? "Not available" : n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(2) + " MB";

async function fingerprint(file: File) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest)).map(v => v.toString(16).padStart(2, "0")).join("");
}

export function InvestigationCenter() {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General cyber incident");
  const [description, setDescription] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState("Other evidence");
  const [source, setSource] = useState("");
  const [observedAt, setObservedAt] = useState("");
  const [indicator, setIndicator] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) as CaseRecord[] : [];
      const loaded = Array.isArray(parsed) ? parsed : [];
      const pendingRaw = localStorage.getItem("digital-kavach-investigation-pending-v1");
      if (pendingRaw) {
        try {
          const pending = JSON.parse(pendingRaw) as {
            label?: string; kind?: string; source?: string; indicator?: string; notes?: string;
            fileName?: string; mimeType?: string; size?: number; sha256?: string; createdAt?: string;
          };
          const now = new Date().toISOString();
          const evidence: Evidence = {
            id: makeId(), label: pending.label || "Imported checker result",
            kind: pending.kind || "Existing Digital Kavach checker result",
            source: pending.source || "Digital Kavach checker",
            observedAt: "", timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown",
            indicator: pending.indicator || "", notes: pending.notes || "",
            fileName: pending.fileName, mimeType: pending.mimeType, size: pending.size,
            sha256: pending.sha256, addedAt: now
          };
          if (loaded[0]) {
            loaded[0] = { ...loaded[0], evidence: [...loaded[0].evidence, evidence] };
          } else {
            const created: CaseRecord = {
              id: makeId(), title: "Imported: " + evidence.label, category: "General cyber incident",
              status: "Open", incidentDate: "", timezone: evidence.timezone,
              description: "Case created automatically from a Digital Kavach checker result. Review and add incident context.",
              createdAt: now, evidence: [evidence]
            };
            loaded.unshift(created);
          }
          localStorage.removeItem("digital-kavach-investigation-pending-v1");
          setNotice("Checker result imported into this browser's Investigation Center case.");
        } catch {
          setNotice("A pending checker result could not be imported. The original checker result remains available on its page.");
        }
      }
      setCases(loaded);
      if (loaded[0]) setActiveId(loaded[0].id);
    } catch { setNotice("Saved local case data could not be read. Export or clear browser storage only after checking whether you need a backup."); }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cases)); }
    catch { setNotice("Browser storage is full or unavailable. Export a backup and remove unused cases."); }
  }, [cases, ready]);

  const active = cases.find(c => c.id === activeId) ?? null;
  const allIndicators = useMemo(() => {
    if (!active) return [];
    const map = new Map<string, Evidence[]>();
    active.evidence.forEach(item => {
      const key = item.indicator.trim().toLowerCase();
      if (key) map.set(key, [...(map.get(key) ?? []), item]);
    });
    return Array.from(map.entries()).filter(([, items]) => items.length > 1);
  }, [active]);

  function createCase() {
    if (!title.trim()) { setNotice("Enter a case title first."); return; }
    const now = new Date().toISOString();
    const record: CaseRecord = {
      id: makeId(), title: title.trim(), category, status: "Open", incidentDate,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown",
      description: description.trim(), createdAt: now, evidence: []
    };
    setCases(current => [record, ...current]);
    setActiveId(record.id); setTitle(""); setDescription(""); setIncidentDate("");
    setNotice("Case created in this browser.");
  }

  function patchCase(patch: Partial<CaseRecord>) {
    if (!active) return;
    setCases(current => current.map(c => c.id === active.id ? { ...c, ...patch } : c));
  }

  function addEvidence(file?: File) {
    if (!active) { setNotice("Create or select a case first."); return; }
    if (!label.trim() && !file) { setNotice("Add an evidence label or select a file."); return; }
    setBusy(true);
    void (async () => {
      let hash: string | undefined;
      if (file) {
        if (file.size > 100 * 1024 * 1024) { setNotice("File exceeds the 100 MB per-file hashing limit."); setBusy(false); return; }
        try { hash = await fingerprint(file); }
        catch { setNotice("This browser could not calculate the file hash. You can still add a metadata-only evidence record."); }
      }
      const item: Evidence = {
        id: makeId(), label: label.trim() || file?.name || "Evidence item", kind,
        source: source.trim() || "Not provided", observedAt, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown",
        indicator: indicator.trim(), notes: notes.trim(), fileName: file?.name, mimeType: file?.type || undefined,
        size: file?.size, sha256: hash, addedAt: new Date().toISOString()
      };
      setCases(current => current.map(c => c.id === active.id ? { ...c, evidence: [...c.evidence, item] } : c));
      setLabel(""); setSource(""); setObservedAt(""); setIndicator(""); setNotes("");
      setNotice(file ? "Evidence metadata and local SHA-256 added. The file itself was not saved or uploaded." : "Evidence record added.");
      setBusy(false);
    })();
  }

  function removeEvidence(id: string) {
    if (!active || !window.confirm("Remove this evidence record from this browser case?")) return;
    patchCase({ evidence: active.evidence.filter(e => e.id !== id) });
  }
  function deleteCase() {
    if (!active || !window.confirm("Permanently delete this case from this browser's saved data? Export a backup first if needed.")) return;
    const remaining = cases.filter(c => c.id !== active.id);
    setCases(remaining); setActiveId(remaining[0]?.id ?? ""); setNotice("Case deleted from this browser.");
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify(cases, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "digital-kavach-local-cases-backup.json"; a.click(); URL.revokeObjectURL(url);
  }
  function printReport() { window.print(); }

  return <main className="container page-wrap investigation-center">
    <div className="eyebrow">DIGITAL KAVACH / CASE WORKSPACE</div>
    <h1 className="page-title">Investigation <span>Center</span></h1>
    <p className="page-lede">Organise digital evidence, record checker findings, review timelines and prepare a preliminary case summary — locally in this browser.</p>
    <div className="assessment-banner"><strong>Local-only MVP · No account or cloud backup</strong><p>Case records are saved in this browser's storage. Evidence files are hashed in memory but are not uploaded or retained. Browser data can be lost; export backups regularly. This is not a certified forensic system.</p></div>

    <div className="investigation-toolbar no-print">
      <button className="button button-ghost" onClick={exportBackup} disabled={!cases.length}>Export case backup (JSON)</button>
      <span>{cases.length} local case{cases.length === 1 ? "" : "s"}</span>
    </div>
    <div className="investigation-layout">
      <aside className="investigation-sidebar no-print">
        <h2>Your cases</h2>
        {cases.length ? cases.map(c => <button key={c.id} className={"case-list-item" + (c.id === activeId ? " active" : "")} onClick={() => setActiveId(c.id)}><strong>{c.title}</strong><small>{c.id} · {c.status}</small></button>) : <p className="muted">No cases created yet.</p>}
        <div className="case-create">
          <h3>Create a case</h3>
          <label>Case title<input value={title} onChange={e => setTitle(e.target.value)} maxLength={100} placeholder="e.g. Suspicious payment message" /></label>
          <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option>General cyber incident</option><option>Phishing / suspicious link</option><option>Suspected payment fraud</option><option>Suspicious message / email</option><option>Media authenticity concern</option><option>Account security concern</option><option>Other</option></select></label>
          <label>Incident date (optional)<input type="datetime-local" value={incidentDate} onChange={e => setIncidentDate(e.target.value)} /></label>
          <label>Short description<textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} maxLength={1000} placeholder="What was reported? Avoid passwords, OTPs and full account details." /></label>
          <button className="button button-primary" onClick={createCase}>Create case</button>
        </div>
      </aside>

      <section className="investigation-main">
        {!active ? <div className="report-note"><strong>Create your first case</strong><p>Use the form to start a local investigation workspace.</p></div> : <>
          <div className="investigation-case-head"><div><span className="tool-tag">{active.id}</span><h2>{active.title}</h2><p>{active.category} · Created {fmt(active.createdAt)}</p></div><div className="no-print"><select aria-label="Case status" value={active.status} onChange={e => patchCase({ status: e.target.value as CaseRecord["status"] })}><option>Open</option><option>Reviewing</option><option>Closed</option></select></div></div>
          {active.description && <p>{active.description}</p>}
          <div className="investigation-stats"><div><small>Evidence records</small><strong>{active.evidence.length}</strong></div><div><small>Repeated exact indicators</small><strong>{allIndicators.length}</strong></div><div><small>Case status</small><strong>{active.status}</strong></div></div>

          <div className="case-create evidence-form no-print">
            <h3>Add evidence record</h3>
            <p className="muted">Attach a metadata record from an existing Digital Kavach check, or select an original file to calculate its SHA-256 locally. The file itself is not stored.</p>
            <label>Evidence label<input value={label} onChange={e => setLabel(e.target.value)} maxLength={120} placeholder="e.g. WhatsApp message received" /></label>
            <label>Evidence type<select value={kind} onChange={e => setKind(e.target.value)}><option>Other evidence</option><option>Video file</option><option>Image file</option><option>URL / website</option><option>Message / email</option><option>UPI screenshot</option><option>APK information</option><option>Existing Digital Kavach checker result</option><option>Document / PDF</option></select></label>
            <label>Source / where obtained<input value={source} onChange={e => setSource(e.target.value)} maxLength={200} placeholder="User supplied, email, URL checker, etc." /></label>
            <label>Observed / received date (optional)<input type="datetime-local" value={observedAt} onChange={e => setObservedAt(e.target.value)} /></label>
            <label>Exact indicator for matching (optional)<input value={indicator} onChange={e => setIndicator(e.target.value)} maxLength={500} placeholder="Same hostname, reference or exact string" /></label>
            <label>Finding / notes<textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} maxLength={2000} placeholder="Record only what was observed. Mark assumptions as unverified." /></label>
            <label>Original file (optional)<input type="file" onChange={e => { const f = e.target.files?.[0]; if (f) { if (!label.trim()) setLabel(f.name); addEvidence(f); e.currentTarget.value = ""; } }} /></label>
            <button className="button button-primary" disabled={busy || !label.trim()} onClick={() => addEvidence()}>{busy ? "Processing…" : "Add evidence record"}</button>
          </div>

          <div className="investigation-section">
            <div className="section-heading"><div><div className="eyebrow">EVIDENCE REGISTER</div><h2>Recorded evidence</h2></div></div>
            {active.evidence.length ? <div className="evidence-list">{active.evidence.map(e => <article className="evidence-card" key={e.id}><div className="evidence-card-head"><div><span className="tool-tag">{e.kind}</span><h3>{e.label}</h3></div><button className="button button-ghost no-print" onClick={() => removeEvidence(e.id)}>Remove</button></div><dl><dt>Source</dt><dd>{e.source}</dd><dt>Observed time</dt><dd>{e.observedAt ? fmt(e.observedAt) + " (" + e.timezone + ")" : "Not provided"}</dd>{e.fileName && <><dt>File</dt><dd>{e.fileName} · {bytes(e.size)} · {e.mimeType || "MIME type unavailable"}</dd></>}{e.sha256 && <><dt>SHA-256</dt><dd><code className="hash-value">{e.sha256}</code></dd></>}{e.indicator && <><dt>Exact indicator</dt><dd>{e.indicator}</dd></>}{e.notes && <><dt>Notes / findings</dt><dd>{e.notes}</dd></>}</dl><small>Record added {fmt(e.addedAt)} · User-supplied fields are not independently verified.</small></article>)}</div> : <p className="muted">No evidence has been added to this case.</p>}
          </div>

          <div className="investigation-section">
            <div className="eyebrow">TIMELINE</div><h2>Case events</h2>
            {[...active.evidence].filter(e => e.observedAt).sort((a,b) => new Date(a.observedAt).getTime() - new Date(b.observedAt).getTime()).map(e => <div className="timeline-item" key={e.id}><strong>{fmt(e.observedAt)}</strong><span>{e.label}</span><small>{e.kind} · {e.timezone}</small></div>)}
            {!active.evidence.some(e => e.observedAt) && <p className="muted">No observed timestamps recorded. The system will not invent missing event times.</p>}
          </div>

          <div className="investigation-section">
            <div className="eyebrow">EXACT-MATCH CORRELATION</div><h2>Possible evidence links</h2>
            {allIndicators.length ? allIndicators.map(([key, items]) => <div className="report-note" key={key}><strong>Possible match: {key}</strong><p>Exact same user-entered indicator appears in:</p><ul>{items.map(i => <li key={i.id}>{i.label} ({i.kind})</li>)}</ul><small>This is a string match only, not proof that the sources are controlled by the same person or entity.</small></div>) : <p className="muted">No repeated exact indicators recorded. Add the same exact hostname or reference to two evidence records to surface a possible link.</p>}
          </div>
          <div className="report-actions no-print"><strong>Case report</strong><p>Print this case view and select “Save as PDF” to create a preliminary report. Export the JSON backup separately to preserve structured records.</p><button className="button button-primary" onClick={printReport}>Print / Save case report as PDF</button><button className="button button-ghost" onClick={deleteCase}>Delete this case</button></div>
        </>}
      </section>
    </div>
    {notice && <p className="privacy-hint" role="status">{notice}</p>}
    <p className="privacy-hint">Privacy: this MVP does not upload case details or evidence files. Do not enter OTPs, passwords, UPI PINs, full card details or unnecessary personal identifiers.</p>
  </main>;
}
