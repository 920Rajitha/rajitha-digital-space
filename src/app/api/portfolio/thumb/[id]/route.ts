import { NextResponse, type NextRequest } from "next/server";
import { DriveError, fetchThumbnail } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

/**
 * Secure thumbnail proxy. Drive's thumbnailLink expires, so we fetch fresh
 * metadata on the server and stream the image back from our own origin.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const w = Math.min(Math.max(Number(req.nextUrl.searchParams.get("w")) || 640, 64), 1600);
  try {
    const upstream = await fetchThumbnail(id, w);
    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    const e = err instanceof DriveError ? err : new DriveError("UPSTREAM_ERROR", "Thumbnail error.", 500);
    return NextResponse.json(
      { ok: false, error: e.code, message: e.message },
      { status: e.status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
