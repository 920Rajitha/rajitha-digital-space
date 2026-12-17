import { NextResponse, type NextRequest } from "next/server";
import { DriveError, listFolder } from "@/lib/google-drive";
import type { DriveListResponse } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  try {
    const data = await listFolder("graphics", {
      pageToken: sp.get("pageToken") ?? undefined,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined,
    });
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (err) {
    const e =
      err instanceof DriveError ? err : new DriveError("UPSTREAM_ERROR", "Unexpected server error.", 500);
    const body: DriveListResponse = {
      ok: false,
      items: [],
      total: 0,
      error: e.code,
      message: e.message,
    };
    return NextResponse.json(body, { status: e.status, headers: { "Cache-Control": "no-store" } });
  }
}
