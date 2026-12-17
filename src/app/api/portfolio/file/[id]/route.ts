import { NextResponse, type NextRequest } from "next/server";
import { DriveError, fetchMedia } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

const PASS_HEADERS = ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"];

/**
 * Streams a portfolio image/video from Drive through our server, forwarding
 * HTTP Range requests so the HTML5 player can seek. Credentials never reach
 * the browser. Only files inside the two configured folders are served.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const upstream = await fetchMedia(id, req.headers.get("range"));
    const headers = new Headers();
    for (const h of PASS_HEADERS) {
      const v = upstream.headers.get(h);
      if (v) headers.set(h, v);
    }
    if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
    headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400");
    return new NextResponse(upstream.body, { status: upstream.status, headers });
  } catch (err) {
    const e = err instanceof DriveError ? err : new DriveError("UPSTREAM_ERROR", "Media error.", 500);
    return NextResponse.json(
      { ok: false, error: e.code, message: e.message },
      { status: e.status, headers: { "Cache-Control": "no-store" } },
    );
  }
}
