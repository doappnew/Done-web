import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { saveResource } from "@/lib/admin-save";

export const POST = adminApi(async (req, { params }) => {
  const res = await saveResource(params.resource, null, await req.json().catch(() => null));
  return NextResponse.json(res.body, { status: res.status });
});
