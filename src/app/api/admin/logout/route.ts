import { NextResponse } from "next/server";
import { adminApi, destroySession } from "@/lib/auth";
export const POST = adminApi(async () => { await destroySession(); return NextResponse.json({ ok: true }); });
