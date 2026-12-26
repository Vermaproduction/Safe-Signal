# Digital Kavach

Privacy-minded digital safety tools and scam-awareness resources.

## Honest product status

Digital Kavach is an early-stage prototype, not a certified cybersecurity product or a replacement for professional incident response, antivirus, bank verification or forensic examination.

Implemented:
- Browser-local URL text heuristics. No submitted destination is opened and no live reputation feed is queried.
- Browser-local image/video file properties and SHA-256 fingerprints.
- C2PA Content Credentials inspection where the browser SDK and media format support it.
- Educational guidance for UPI payment safety and APK installation risks.

Not yet implemented or independently validated:
- Live phishing/malware URL reputation and redirect analysis.
- Trained AI image/video/audio classifiers, deepfake and lip-sync analysis.
- APK static malware scanning.
- UPI screenshot OCR or bank-side transaction verification.
- SOC/SIEM integrations, case management, enterprise access controls or independent penetration testing.

A result that finds no indicators does not prove that something is safe. C2PA provenance validation does not prove that a depicted event is true. A UPI screenshot is not proof of payment.

## Security architecture

See [docs/SECURITY-ARCHITECTURE.md](docs/SECURITY-ARCHITECTURE.md) for:
- Current implemented vs. planned capabilities.
- Evidence and confidence semantics.
- URL, media, APK and UPI safety requirements.
- Privacy/data-handling principles.
- Professional assurance gates before making security claims.

## Development

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run lint
npm run build
npm run dev
```

## CI

GitHub Actions runs lint and production build checks on pushes and pull requests to `main`. Passing CI is a basic engineering gate, not a penetration test, model benchmark, certification or guarantee that every detection works.

## Secrets and external services

The current app does not require provider API keys. Future credentials must be stored in deployment environment variables or a secret manager, never committed to source control. Any external analysis provider must be disclosed with explicit user consent, purpose, data fields and retention terms before private files are sent.

## Deployment and SEO

Deploy with the linked Vercel project. Search ranking is not guaranteed. Verify the production domain in Google Search Console, submit `/sitemap.xml`, publish useful original content and monitor indexing and Core Web Vitals.
