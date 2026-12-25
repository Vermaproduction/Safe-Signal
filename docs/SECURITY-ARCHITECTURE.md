# SafeSignal security architecture and assurance plan

Last reviewed: 2026-12-25

## Product truth and current assurance level

SafeSignal is currently a privacy-minded prototype and educational triage interface. It is **not** a certified security product, managed detection and response service, antivirus engine, bank verification service, or forensic laboratory.

Implemented in the current application:
- URL text heuristics run in the browser. The destination is not fetched and no live reputation source is queried.
- Image/video basic file properties and SHA-256 are computed locally in the browser.
- C2PA Content Credentials are inspected locally when the media format and browser SDK support it.
- UPI, APK, scam-awareness and privacy pages currently provide guidance; they do not perform transaction or package scanning.

Not implemented or not yet independently validated:
- Commercial or community URL threat-intelligence feeds, domain-age enrichment, redirect-chain analysis, DNS reputation, certificate analysis or sandboxing.
- Trained and benchmarked image/video/audio deepfake classifiers, temporal video analysis, face manipulation analysis, voice cloning detection or lip-sync analysis.
- APK parsing, Android manifest/permission analysis, signing-certificate reputation, static malware signatures, SBOM generation or sandbox execution.
- OCR-based UPI screenshot extraction or bank/payment-provider verification.
- SOC/SIEM integrations, case management, analyst review, audit logging, tenant controls or service-level commitments.

Do not describe any missing capability as available. A missing signal is not a clean bill of health.

## Result semantics

Use evidence states rather than a binary real/fake or safe/unsafe label:
- **Malicious evidence observed**: a named source or deterministic rule produced a reproducible indicator. Include source, observation time, indicator, and limitations.
- **Suspicious indicators**: one or more weak or contextual indicators exist; not a verdict.
- **No known indicators found**: only the explicitly named checks ran and returned no match. This never means safe.
- **Inconclusive / unsupported**: required evidence was unavailable, unsupported, stale, or could not be validated.
- **Verification error**: the check did not complete. Never map an error to safe.

Every result should include:
1. Scan ID and UTC timestamp.
2. File or URL fingerprint where appropriate (avoid exposing secrets in URLs).
3. Exact checks executed and checks skipped.
4. Data source, source freshness and version.
5. Findings with evidence and severity rationale.
6. Confidence calibration methodology, if validated; otherwise do not show a numeric probability.
7. Known false-positive and false-negative limitations.
8. Recommended safe next steps and an escalation path.

## URL reputation design

A future reputation service must use reputable, licensed or explicitly permitted sources. Record source attribution, last-updated time, match type, and feed errors. Normalize domains carefully (IDNA, public-suffix boundaries, IPv4/IPv6, ports and credentials). Treat redirects and shortened URLs as separate indicators.

Security requirements:
- Never fetch arbitrary user-submitted URLs from the application server without a dedicated isolated fetch service.
- If redirect inspection is introduced, block private, loopback, link-local, reserved and metadata-service IP ranges at every redirect; resolve and validate DNS at connection time; defend against DNS rebinding; limit redirects, bytes, time and content types.
- Do not execute downloaded content. Do not render untrusted remote HTML in the application origin.
- Redact query strings and credentials from logs and reports. Avoid storing submitted URLs by default.
- A reputation timeout or provider outage must produce **inconclusive**, not clean.

## Media provenance and synthetic-media analysis

C2PA validation concerns signed provenance claims and credential integrity. It does not prove that a depicted event happened, that a person consented, or that the scene is truthful. Absence of credentials is inconclusive.

A future classifier must be evaluated across multiple generators, editing pipelines, compression levels, resolutions, languages, skin tones, camera types and real-world capture conditions. Publish model/version, supported formats, dataset scope, evaluation date, false-positive rate and false-negative rate. Avoid a universal numeric “AI probability” unless calibration is demonstrated on representative held-out data. Keep provenance, metadata, pixel-level signals and model output as separate evidence categories.

Do not make identity or criminality claims about people from media scores. Provide a human-review path for consequential decisions.

## APK static-analysis design

APK analysis must be static-only in the initial product. Never execute or install an uploaded APK. Parse in a constrained worker with CPU, memory, file-count and time limits. Validate ZIP structure and decompression ratios, reject path traversal, cap expanded size, and treat all manifest strings and metadata as untrusted. Report permissions, exported components, signing-certificate details and known signatures as indicators, not proof of malware or safety. Do not upload samples to third-party services without explicit informed consent.

## UPI and payment-screenshot design

A screenshot, SMS, QR image or receipt cannot prove settlement. A future OCR feature may extract visible fields and flag inconsistencies, but must always instruct the recipient to verify credit independently in their own bank/payment app. Never request UPI PIN, OTP, password or full banking credentials. Do not claim direct bank verification unless a regulated, authenticated provider integration is actually implemented.

## Privacy and data handling

- Prefer browser-local processing for private media.
- For any future external provider, obtain explicit consent before transfer and disclose provider, purpose, fields sent, retention, region and deletion route.
- Set explicit upload size/type limits, verify file signatures server-side, generate random object names, store outside the web root, scan safely, and delete temporary files on a documented schedule.
- Do not persist raw media or sensitive URL parameters by default.
- Keep secrets in deployment environment variables or a secret manager; never commit credentials.
- Define retention, access controls, encryption, breach response and deletion before enabling accounts or case storage.

## Professional assurance gates before public security claims

1. Threat model and abuse-case review.
2. Automated unit, integration and end-to-end tests for every advertised check.
3. Dependency and secret scanning in CI; reproducible dependency lockfile.
4. SAST, DAST and upload/SSRF/path-traversal tests where relevant.
5. Independent penetration test before handling sensitive uploads or enterprise data.
6. Benchmark datasets with documented licenses, provenance, holdout separation and adversarial testing.
7. Measure precision, recall, false-positive rate, false-negative rate and abstention rate by supported class and environment.
8. Versioned detection rules/models, changelog, rollback and incident response process.
9. Public security contact and coordinated vulnerability disclosure policy.
10. No certification, compliance, or “trusted by professionals” claim without an actual audit and permission to make that claim.

## Standards alignment

Use NIST Cybersecurity Framework 2.0 for governance/risk outcomes, NIST SP 800-61 Rev. 3 for incident-response planning, NIST SP 800-218 SSDF for secure development, and OWASP guidance for application and upload security. Alignment is a design reference, not certification or compliance attestation.

## Current public-facing wording

Recommended: “SafeSignal provides preliminary checks and safety guidance. Results are limited to the checks listed in each report. A result that finds no indicators does not prove a file, link, app or payment is safe.”

Avoid: “100% accurate”, “detects every scam”, “guaranteed safe”, “forensic-grade”, “bank verified”, “malware-free”, “AI detector with proven accuracy”, or claims of law-enforcement/SOC readiness until independently evidenced.
