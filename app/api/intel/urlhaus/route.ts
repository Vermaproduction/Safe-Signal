import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isPublicHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
  // Do not send IP literals or local/private destinations to a third party.
  if (/^[0-9.]+$/.test(host) || host.includes(":")) return false;
  return host.includes(".") && !host.startsWith(".") && !host.endsWith(".");
}

export async function POST(request: NextRequest) {
  let body: { url?: unknown; consent?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "invalid_request", message: "A valid JSON request is required." }, { status: 400 });
  }

  if (body.consent !== true) {
    return NextResponse.json({ status: "consent_required", message: "Explicit consent is required before sending a hostname to URLhaus." }, { status: 400 });
  }
  if (typeof body.url !== "string" || body.url.length > 2048) {
    return NextResponse.json({ status: "invalid_url", message: "Provide a URL no longer than 2048 characters." }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(body.url) ? body.url : `https://${body.url}`);
  } catch {
    return NextResponse.json({ status: "invalid_url", message: "The supplied URL is invalid." }, { status: 400 });
  }
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password || !isPublicHostname(parsed.hostname)) {
    return NextResponse.json({ status: "unsupported_target", message: "Only public domain hostnames can be checked." }, { status: 400 });
  }

  const authKey = process.env.ABUSECH_AUTH_KEY;
  if (!authKey) {
    return NextResponse.json({ status: "provider_not_configured", message: "Live URL reputation is not configured on this deployment. Local checks are still available." }, { status: 503 });
  }

  const checkedAt = new Date().toISOString();
  try {
    const response = await fetch("https://urlhaus-api.abuse.ch/v1/host/", {
      method: "POST",
      headers: {
        "Auth-Key": authKey,
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "application/json"
      },
      body: new URLSearchParams({ host: parsed.hostname }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) {
      return NextResponse.json({ status: "provider_error", source: "URLhaus", checkedAt, message: "The reputation provider did not return a successful response. No safety conclusion can be made." }, { status: 502 });
    }

    const data = await response.json() as {
      query_status?: string;
      host?: string;
      url_count?: number | string;
      urls?: Array<{ url?: string; url_status?: string; threat?: string; date_added?: string; tags?: string[] }>;
    };
    if (data.query_status === "no_results") {
      return NextResponse.json({ status: "no_known_match", source: "URLhaus", checkedAt, hostname: parsed.hostname, message: "URLhaus returned no known malware-URL match for this hostname. This does not prove the site is safe." });
    }
    if (data.query_status !== "ok") {
      return NextResponse.json({ status: "inconclusive", source: "URLhaus", checkedAt, hostname: parsed.hostname, message: "The provider response could not be interpreted. No safety conclusion can be made." }, { status: 502 });
    }

    const entries = Array.isArray(data.urls) ? data.urls.slice(0, 20).map((item) => ({
      url: typeof item.url === "string" ? item.url.slice(0, 500) : undefined,
      status: item.url_status,
      threat: item.threat,
      dateAdded: item.date_added,
      tags: Array.isArray(item.tags) ? item.tags.slice(0, 10) : []
    })) : [];
    return NextResponse.json({
      status: "known_malware_urls_found",
      source: "URLhaus",
      checkedAt,
      hostname: parsed.hostname,
      listedCount: data.url_count ?? entries.length,
      entries,
      message: "URLhaus reports malware-distribution URL(s) associated with this hostname. This is a significant warning, but does not by itself establish the status of every page on the host."
    });
  } catch {
    return NextResponse.json({ status: "provider_unavailable", source: "URLhaus", checkedAt, hostname: parsed.hostname, message: "The provider could not be reached before the timeout. Result is inconclusive, not safe." }, { status: 504 });
  }
}
