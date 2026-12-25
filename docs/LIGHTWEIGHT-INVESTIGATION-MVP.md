# SafeSignal Lightweight Investigation MVP

Last reviewed: 2026-12-25

## Product decision

Build a small, evidence-first case workspace inside the existing SafeSignal application. Do not introduce microservices, a graph database, paid AI, continuous monitoring, or paid threat-intelligence feeds in the MVP.

The MVP is a preliminary triage and evidence-organization aid. It is not a forensic laboratory, a law-enforcement system, a bank-verification service, or a certified cybersecurity product.

## MVP: core features only

### 1. Case workspace
Purpose: group the user's related checks and notes under one incident.

Required:
- Create, rename, close and delete a case.
- Generate an opaque case ID.
- Record user-entered incident date, timezone, category and short description.
- Show case status: Open, Reviewing, Closed.
- Do not expose one user's cases to another user.

MVP implementation:
- Start with a browser-only, single-device workspace and clearly label it as local to this browser.
- Do not claim cloud backup, cross-device sync, account isolation or durable storage.
- Avoid storing raw evidence files in localStorage. If persistence is introduced, use IndexedDB deliberately and document browser/device-loss limitations.
- Provide explicit export and delete controls; warn before deletion.

### 2. Evidence register
Purpose: make evidence traceable without building a large storage service.

Required:
- Add an evidence record with type, user-provided label, source, observed/received time, timezone and notes.
- Record SHA-256 for supported files when computed locally.
- Keep original evidence separate from analyst notes and AI-generated summaries.
- Show whether a field is user-entered, machine-extracted or externally verified.
- Allow removal and export of the evidence register.

MVP implementation:
- Reuse existing browser-local hashing where practical.
- Do not upload files to a server or external provider.
- Do not describe a hash as proof of authenticity; it only fingerprints the exact bytes that were hashed.
- Do not overwrite original evidence. If a file is changed, it is a new evidence item with a new hash.

### 3. Existing checker result linking
Purpose: attach results from existing SafeSignal tools to a case.

Required:
- Attach a checker name, scan time, result state, findings and limitations.
- Preserve exact result wording and checks performed.
- Distinguish a checker result from independently verified fact.

MVP implementation:
- Start with manually attachable summaries or a structured result object passed by the current page.
- Integrate one checker at a time.
- No new external API dependency is required.

### 4. Timeline
Purpose: arrange evidence and observations chronologically.

Required:
- Display event time, timezone, source and whether time is user-entered or extracted.
- Allow sorting and flag missing/uncertain timestamps.
- Never invent missing event times.

MVP implementation:
- Simple sorted list/table; no separate graph database or real-time processing.

### 5. Basic correlation and contradiction flags
Purpose: help users notice possible links without presenting guesses as facts.

Required:
- Match exact repeated indicators only when the same normalized value is present (for example, the same hostname or reference string).
- Show both evidence records supporting each relationship.
- Label relationships as "possible match" and explain the matching field.
- Flag conflicting user-entered values without deciding which is true.
- No numeric confidence score until a validated calibration method exists.

MVP implementation:
- Deterministic TypeScript rules and ordinary database/browser data structures.
- No LLM required. No fuzzy identity matching, face matching, attribution or suspect identification.

### 6. Report export
Purpose: produce a useful, honest summary.

Required:
- Case summary, evidence register, timeline, checker findings, exact methods, limitations and user-entered notes.
- Include generated-at timestamp and case ID.
- Clearly label user-entered information, automated observations and unverified hypotheses.
- State that no indicators found does not mean safe.
- Include SafeSignal's preliminary-review disclaimer.

MVP implementation:
- Reuse the existing browser print-to-PDF flow.
- Do not call it a certified forensic report or claim server-generated PDF.

## Explicitly deferred

- Paid AI APIs and external AI processing of private evidence.
- Paid/community threat-intelligence integrations until license, commercial-use terms, cost and privacy are reviewed.
- Dedicated graph database, vector database, message queue, microservices and Kubernetes.
- Continuous monitoring, automated crawling, arbitrary URL fetching or sandboxing.
- Deepfake classifiers, face recognition, voice identification and automated attribution.
- APK execution or dynamic malware analysis.
- Bank/payment-provider verification.
- Multi-tenant cloud evidence vault, team collaboration and role-based enterprise controls.
- Legal admissibility, forensic certification or compliance claims.

## Minimum security and privacy requirements

Before any cloud evidence storage or user accounts are enabled:
1. Define a threat model and data classification.
2. Use authenticated access and server-enforced per-user authorization on every case and evidence operation.
3. Encrypt data in transit and at rest; keep keys and provider secrets out of source control.
4. Define retention, deletion, backup and restore behavior.
5. Validate file size, type and signatures; generate random object names; store outside the web root.
6. Add audit events for case/evidence create, view, export and delete actions.
7. Prevent cross-user access with automated authorization tests.
8. Obtain explicit consent before sending any evidence or derived data to an external service.
9. Do not store OTPs, passwords, UPI PINs or full payment credentials.
10. Complete security review before handling sensitive evidence in a hosted vault.

## Suggested implementation order

1. Define typed case/evidence/result models and validation.
2. Build the local-only case workspace and evidence register.
3. Add timeline and exact-match correlation.
4. Link one existing checker result at a time.
5. Add a report export section using the existing print stylesheet.
6. Add unit and end-to-end tests for data handling, export and limitations.
7. Only after a separate design/security review, consider authenticated cloud persistence.

## Acceptance criteria

- A user can create a case and add evidence metadata without uploading evidence files.
- Supported files are hashed locally; the UI explains what a hash does and does not prove.
- Timeline entries preserve timezone and provenance of timestamps.
- Every relationship identifies the exact matching fields and both supporting records.
- Contradictions are flagged, not silently resolved.
- Reports include methods, limitations, provenance labels and a preliminary-review disclaimer.
- No paid API, external AI, external feed or new infrastructure is required for the MVP.
- Existing checker behavior is not weakened and current build/lint checks pass before merge.
