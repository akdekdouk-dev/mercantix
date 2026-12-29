import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Free authentication probe only. Never return account details, keys or upstream bodies.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (process.env.VERCEL_ENV !== "preview") {
    return NextResponse.json({ status: "disabled" }, { status: 404, headers });
  }
  const key = process.env.APISH_KEY;
  if (!key) return NextResponse.json({ status: "missing_configuration" }, { status: 503, headers });
  try {
    const response = await fetch("https://api.api.sh/v1/account", {
      headers: { "x-api-key": key },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000)
    });
    if (response.body) await response.body.cancel();
    return NextResponse.json({ status: response.ok ? "authenticated" : "upstream_rejected", upstreamStatus: response.status, searchCreditsUsed: 0 }, { status: response.ok ? 200 : 502, headers });
  } catch {
    return NextResponse.json({ status: "unreachable" }, { status: 503, headers });
  }
}
