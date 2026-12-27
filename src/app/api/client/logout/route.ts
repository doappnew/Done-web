import { NextResponse } from "next/server";
import { ready } from "@/lib/db";
import { endSession } from "@/lib/customer";
import { sameOrigin } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  await ready();
  await endSession();
  return NextResponse.json({ ok: true });
}
