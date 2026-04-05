import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0"
};

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    },
    {
      status: 200,
      headers: noStoreHeaders
    }
  );
}

export function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: noStoreHeaders
  });
}
