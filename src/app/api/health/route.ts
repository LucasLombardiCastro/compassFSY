import { NextResponse } from "next/server";

// Uptime health check. Kept dynamic so it is always served by the app, not from
// the edge cache (a cached 200 would hide an outage).
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ status: "ok" });
}
