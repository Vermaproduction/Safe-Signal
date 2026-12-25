# URLhaus live reputation lookup

SafeSignal can optionally query URLhaus for known malware-distribution URLs associated with a submitted hostname.

## Privacy and consent

The browser must send `consent: true` only after the user actively checks the disclosure and presses the separate lookup button. The server sends only the parsed hostname to URLhaus; it does not send the path, query string, fragment, or full URL. The application does not store the submitted URL or provider response. A hostname is still potentially identifying browsing data, so the transfer must be disclosed clearly.

## Configure

1. Obtain an Auth-Key through the official abuse.ch account process.
2. Add `ABUSECH_AUTH_KEY` as a server-only environment variable in Vercel for Preview and Production as appropriate.
3. Never use a `NEXT_PUBLIC_` prefix and never commit the key.
4. Redeploy after adding the variable.

The route fails closed when the key is missing, consent is absent, the hostname is not a public domain, or the provider is unavailable. Provider errors and timeouts are inconclusive, never clean results.

## Scope and limitations

URLhaus tracks URLs used for malware distribution. It is not a complete phishing database, general website reputation service, or guarantee that a site is safe. A no-match result means only that URLhaus returned no known match for the queried hostname at that time. Source: https://urlhaus.abuse.ch/api/.
