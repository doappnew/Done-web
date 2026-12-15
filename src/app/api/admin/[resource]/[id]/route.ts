import { NextResponse } from "next/server";
import { adminApi } from "@/lib/auth";
import { saveResource, deleteResource } from "@/lib/admin-save";

export const PUT = adminApi(async (req, { params }) => {
  const res = await saveResource(params.resource, Number(params.id), await req.json().catch(() => null));
  return NextResponse.json(res.body, { status: res.status });
});
export const DELETE = adminApi(async (_req, { params }) => {
  const res = await deleteResource(params.resource, Number(params.id));
  return NextResponse.json(res.body, { status: res.status });
});
