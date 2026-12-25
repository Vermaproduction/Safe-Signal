# SafeSignal

Privacy-minded digital safety tools and scam-awareness resources.

## Current status
- Responsive multi-page Next.js website.
- SEO metadata, canonical URLs, Open Graph metadata, sitemap and robots rules.
- Local URL text-pattern review that does not open or submit the URL.
- Educational guides for image/video authenticity, UPI payment verification, APK safety and scam awareness.
- Privacy and limitation disclosures.

**Important:** This is an initial web foundation, not a live threat-intelligence service. It does not connect to URL reputation APIs, AI image/video detection providers, bank systems or APK scanning engines. Guide pages do not accept file uploads. Never describe this prototype as a full malware or deepfake detector.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Environment and secrets
The current app requires no API keys. Future provider credentials must be stored in deployment environment variables and never committed to GitHub. Document data flow, consent and retention before connecting external services.

## Deploy
Import this repository into Vercel and deploy with the default Next.js settings. Update the canonical site URL and sitemap when the final production domain is confirmed.

## SEO
Search visibility is not guaranteed. Publish useful original content, verify the deployed domain in Google Search Console, submit /sitemap.xml and monitor indexing and Core Web Vitals.
