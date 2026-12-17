import "server-only";
import { createSign } from "node:crypto";
import type {
  DriveErrorCode,
  DriveItem,
  DriveKind,
  DriveListResponse,
} from "@/types/portfolio";
import { titleFromFileName } from "@/lib/utils";

// DRIVE_API_BASE exists only so the integration can be tested against a local mock.
const DRIVE_API = process.env.DRIVE_API_BASE?.trim() || "https://www.googleapis.com/drive/v3";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

export type FolderKey = "graphics" | "videos";

const FOLDER_ENV: Record<FolderKey, string> = {
  graphics: "GOOGLE_DRIVE_GRAPHIC_FOLDER_ID",
  videos: "GOOGLE_DRIVE_VIDEO_FOLDER_ID",
};

const KIND_FOR_FOLDER: Record<FolderKey, DriveKind> = {
  graphics: "image",
  videos: "video",
};

export class DriveError extends Error {
  constructor(
    public code: DriveErrorCode,
    message: string,
    public status = 500,
  ) {
    super(message);
    this.name = "DriveError";
  }
}

/* ────────────────────────────── configuration ───────────────────────────── */

/** Rajitha's actual Drive folders — used when the env vars are not set. */
const DEFAULT_FOLDER_IDS: Record<FolderKey, string> = {
  graphics: "1vwYifMTlwg5Sa9r_r2H_d5XE-dV36fn9",
  videos: "1I47u0OTPAW70yYY1JH6ZQ8H37vgeBk87",
};

export function getFolderId(key: FolderKey): string {
  return process.env[FOLDER_ENV[key]]?.trim() || DEFAULT_FOLDER_IDS[key];
}

function hasServiceAccount(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
  );
}

export function isConfigured(): boolean {
  return Boolean(process.env.GOOGLE_DRIVE_API_KEY?.trim()) || hasServiceAccount();
}

/* ─────────────────────────────── tiny TTL cache ─────────────────────────── */

interface CacheEntry<T> {
  value: T;
  expires: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await load();
  memoryCache.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}

const LIST_TTL = 5 * 60 * 1000;
const META_TTL = 10 * 60 * 1000;

/* ───────────────────────── service-account auth (optional) ──────────────── */

let tokenCache: { token: string; expires: number } | null = null;

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getServiceAccountToken(): Promise<string> {
  if (tokenCache && tokenCache.expires > Date.now() + 60_000) return tokenCache.token;

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY!.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/drive.readonly",
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = base64url(signer.sign(key));

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${signature}`,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new DriveError(
      "PERMISSION_DENIED",
      "Could not authenticate with the configured Google service account.",
      502,
    );
  }
  const json = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = { token: json.access_token, expires: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

/** Builds URL + headers for an authenticated Drive request. */
async function authorize(url: URL): Promise<{ url: URL; headers: Record<string, string> }> {
  if (!isConfigured()) {
    throw new DriveError(
      "NOT_CONFIGURED",
      "Google Drive is not configured. Set GOOGLE_DRIVE_API_KEY (see README).",
      503,
    );
  }
  if (hasServiceAccount()) {
    const token = await getServiceAccountToken();
    return { url, headers: { Authorization: `Bearer ${token}` } };
  }
  url.searchParams.set("key", process.env.GOOGLE_DRIVE_API_KEY!.trim());
  return { url, headers: {} };
}

/* ─────────────────────────────── error mapping ──────────────────────────── */

async function toDriveError(res: Response): Promise<DriveError> {
  let reason = "";
  try {
    const body = (await res.json()) as {
      error?: { message?: string; errors?: { reason?: string }[] };
    };
    reason = body.error?.errors?.[0]?.reason ?? body.error?.message ?? "";
  } catch {
    /* body not JSON */
  }
  if (/api key|keyInvalid|API_KEY/i.test(reason)) {
    return new DriveError(
      "PERMISSION_DENIED",
      "The Google Drive API key is invalid. Check GOOGLE_DRIVE_API_KEY and that the Drive API is enabled.",
      403,
    );
  }
  if (res.status === 404 || res.status === 400) {
    return new DriveError(
      "FOLDER_NOT_FOUND",
      `Drive could not find the folder/file (${reason || res.status}). Check the folder ID and that it is shared.`,
      404,
    );
  }
  if (res.status === 403 || res.status === 401) {
    if (/rate|quota|limit/i.test(reason)) {
      return new DriveError("QUOTA_EXCEEDED", "Google Drive API quota exceeded. Try again later.", 429);
    }
    return new DriveError(
      "PERMISSION_DENIED",
      `Drive denied access (${reason || res.status}). Share the folder as "Anyone with the link – Viewer", enable the Drive API for your key, or use a service account.`,
      403,
    );
  }
  if (res.status === 429) {
    return new DriveError("QUOTA_EXCEEDED", "Google Drive API quota exceeded. Try again later.", 429);
  }
  return new DriveError("UPSTREAM_ERROR", `Google Drive returned ${res.status}.`, 502);
}

async function driveFetch(url: URL, init: RequestInit = {}): Promise<Response> {
  const { url: signed, headers } = await authorize(url);
  try {
    return await fetch(signed, {
      ...init,
      headers: { ...headers, ...(init.headers as Record<string, string> | undefined) },
      cache: "no-store",
    });
  } catch {
    throw new DriveError("NETWORK_ERROR", "Could not reach Google Drive.", 502);
  }
}

/* ────────────────────────────────── listing ─────────────────────────────── */

interface RawFile {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  modifiedTime?: string;
  size?: string;
  imageMediaMetadata?: { width?: number; height?: number };
  videoMediaMetadata?: { width?: number; height?: number; durationMillis?: string };
}

const LIST_FIELDS =
  "nextPageToken,files(id,name,mimeType,createdTime,modifiedTime,size,imageMediaMetadata(width,height),videoMediaMetadata(width,height,durationMillis))";

function mimeFilter(kind: DriveKind): string {
  return kind === "image" ? "mimeType contains 'image/'" : "mimeType contains 'video/'";
}

function toItem(raw: RawFile, kind: DriveKind): DriveItem {
  const width = raw.imageMediaMetadata?.width ?? raw.videoMediaMetadata?.width;
  const height = raw.imageMediaMetadata?.height ?? raw.videoMediaMetadata?.height;
  const durationMs = raw.videoMediaMetadata?.durationMillis
    ? Number(raw.videoMediaMetadata.durationMillis)
    : undefined;

  const item: DriveItem = {
    id: raw.id,
    name: raw.name,
    title: titleFromFileName(raw.name),
    mimeType: raw.mimeType,
    kind,
    createdTime: raw.createdTime,
    modifiedTime: raw.modifiedTime,
    width,
    height,
    durationMs,
    size: raw.size ? Number(raw.size) : undefined,
    // Always routed through our own proxy so expiring Drive URLs are never stored.
    thumbnailUrl: `/api/portfolio/thumb/${raw.id}?w=640`,
  };
  if (kind === "image") {
    item.fullUrl = `/api/portfolio/file/${raw.id}`;
  } else {
    item.previewUrl = `https://drive.google.com/file/d/${raw.id}/preview`;
    item.streamUrl = `/api/portfolio/file/${raw.id}`;
  }
  return item;
}

const naturalCompare = new Intl.Collator("en", { numeric: true, sensitivity: "base" }).compare;

const FILE_MIME_TYPES: Record<DriveKind, Record<string, string>> = {
  image: {
    apng: "image/apng",
    avif: "image/avif",
    bmp: "image/bmp",
    gif: "image/gif",
    heic: "image/heic",
    heif: "image/heif",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    png: "image/png",
    svg: "image/svg+xml",
    tif: "image/tiff",
    tiff: "image/tiff",
    webp: "image/webp",
  },
  video: {
    "3gp": "video/3gpp",
    avi: "video/x-msvideo",
    flv: "video/x-flv",
    m4v: "video/x-m4v",
    mkv: "video/x-matroska",
    mov: "video/quicktime",
    mp4: "video/mp4",
    mpeg: "video/mpeg",
    mpg: "video/mpeg",
    ogv: "video/ogg",
    webm: "video/webm",
    wmv: "video/x-ms-wmv",
  },
};

function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (match, entity: string) => {
    const named: Record<string, string> = {
      amp: "&",
      quot: '"',
      apos: "'",
      lt: "<",
      gt: ">",
      nbsp: " ",
    };
    if (!entity.startsWith("#")) return named[entity.toLowerCase()] ?? match;
    const point = entity[1].toLowerCase() === "x"
      ? Number.parseInt(entity.slice(2), 16)
      : Number.parseInt(entity.slice(1), 10);
    return Number.isSafeInteger(point) && point >= 0 && point <= 0x10ffff
      ? String.fromCodePoint(point)
      : match;
  });
}

function parsePublicFiles(html: string, kind: DriveKind): DriveItem[] {
  const entries = [...html.matchAll(/<div class="flip-entry" id="entry-([\w-]+)"[^>]*>/g)];
  const items: DriveItem[] = [];

  entries.forEach((entry, index) => {
    const start = entry.index;
    if (start === undefined) return;
    const end = entries[index + 1]?.index ?? html.length;
    const block = html.slice(start, end);
    const titleMatch = block.match(/<div class="flip-entry-title">([\s\S]*?)<\/div>/);
    if (!titleMatch) return;

    const name = decodeHtmlEntities(titleMatch[1].replace(/<[^>]*>/g, "").trim());
    const extension = name.match(/\.([^.]+)$/)?.[1].toLowerCase();
    const format = kind === "image"
      ? block.match(/alt="(APNG|AVIF|BMP|GIF|HEIC|HEIF|JPEG|JPG|PNG|SVG|TIFF|TIF|WebP)(?: Image)?"/i)?.[1].toLowerCase()
      : undefined;
    const mimeType = (extension && FILE_MIME_TYPES[kind][extension]) ||
      (format && FILE_MIME_TYPES.image[format === "tif" ? "tiff" : format]);
    if (!mimeType) return;

    const id = entry[1];
    const item: DriveItem = {
      id,
      name,
      title: titleFromFileName(name),
      mimeType,
      kind,
      thumbnailUrl: `/api/portfolio/thumb/${id}?w=640`,
    };
    if (kind === "image") item.fullUrl = `/api/portfolio/file/${id}`;
    else {
      item.previewUrl = `https://drive.google.com/file/d/${id}/preview`;
      item.streamUrl = `/api/portfolio/file/${id}`;
    }
    items.push(item);
  });

  return items.sort((a, b) => naturalCompare(a.name, b.name));
}

async function fetchPublicFolderFiles(key: FolderKey): Promise<DriveItem[]> {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(getFolderId(key))}`;
  let response: Response;
  try {
    response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new DriveError("NETWORK_ERROR", `Could not reach the public ${key} Google Drive folder.`, 502);
  }
  if (!response.ok) {
    const code = response.status === 404
      ? "FOLDER_NOT_FOUND"
      : response.status === 401 || response.status === 403
        ? "PERMISSION_DENIED"
        : "UPSTREAM_ERROR";
    throw new DriveError(code, `Google Drive folder preview returned ${response.status}.`, 502);
  }

  const html = await response.text();
  if (html.length > 8_000_000) {
    throw new DriveError("UPSTREAM_ERROR", "Google Drive folder listing is too large to process.", 502);
  }
  const kind = KIND_FOR_FOLDER[key];
  const items = parsePublicFiles(html, kind);
  if (items.length === 0 && !/drop files here|no items|folder is empty|no files/i.test(html)) {
    if (/you need access|request access/i.test(html)) {
      throw new DriveError("PERMISSION_DENIED", `Share the ${key} folder as Anyone with the link – Viewer.`, 403);
    }
    if (!/class="flip-entry"/.test(html)) {
      throw new DriveError("UPSTREAM_ERROR", "Google Drive returned an unrecognized public folder listing.", 502);
    }
  }
  return items;
}

async function getPublicFolderFiles(key: FolderKey): Promise<DriveItem[]> {
  return cached(`public-${key}`, LIST_TTL, () => fetchPublicFolderFiles(key));
}

async function listPublicFolder(
  key: FolderKey,
  opts: { pageToken?: string; pageSize?: number },
): Promise<DriveListResponse> {
  const pageSize = Math.min(Math.max(opts.pageSize ?? 60, 1), 200);
  const offset = opts.pageToken ? Number(opts.pageToken) : 0;
  if (!Number.isSafeInteger(offset) || offset < 0) {
    throw new DriveError("FOLDER_NOT_FOUND", "Invalid page token.", 400);
  }
  const items = await getPublicFolderFiles(key);
  const page = items.slice(offset, offset + pageSize);
  return {
    ok: true,
    items: page,
    total: items.length,
    nextPageToken: offset + pageSize < items.length ? String(offset + pageSize) : undefined,
  };
}

export async function listFolder(
  key: FolderKey,
  opts: { pageToken?: string; pageSize?: number } = {},
): Promise<DriveListResponse> {
  if (!isConfigured()) {
    return listPublicFolder(key, opts);
  }
  const folderId = getFolderId(key);
  const kind = KIND_FOR_FOLDER[key];
  const pageSize = Math.min(Math.max(opts.pageSize ?? 60, 1), 200);
  const cacheKey = `list:${key}:${opts.pageToken ?? ""}:${pageSize}`;

  return cached(cacheKey, LIST_TTL, async () => {
    const url = new URL(`${DRIVE_API}/files`);
    url.searchParams.set("q", `'${folderId}' in parents and trashed = false and ${mimeFilter(kind)}`);
    url.searchParams.set("fields", LIST_FIELDS);
    url.searchParams.set("pageSize", String(pageSize));
    // Consistent, global ordering across pages (e.g. "2" before "10").
    url.searchParams.set("orderBy", "name_natural");
    url.searchParams.set("supportsAllDrives", "true");
    url.searchParams.set("includeItemsFromAllDrives", "true");
    if (opts.pageToken) url.searchParams.set("pageToken", opts.pageToken);

    const res = await driveFetch(url);
    if (!res.ok) throw await toDriveError(res);

    const data = (await res.json()) as { files?: RawFile[]; nextPageToken?: string };
    const items = (data.files ?? [])
      .map((f) => toItem(f, kind))
      // Defensive: keep strict separation of images and videos.
      .filter((i) => i.mimeType.startsWith(`${kind}/`))
      .sort((a, b) => naturalCompare(a.name, b.name));

    return {
      ok: true,
      items,
      total: items.length,
      nextPageToken: data.nextPageToken,
    } satisfies DriveListResponse;
  });
}

/* ───────────────────── file metadata + folder membership check ──────────── */

interface FileMeta {
  id: string;
  mimeType: string;
  parents?: string[];
  thumbnailLink?: string;
}

/** Fetches metadata fresh (thumbnailLink expires), cached only briefly. */
async function getFileMeta(fileId: string, ttlMs: number): Promise<FileMeta> {
  return cached(`meta:${fileId}`, ttlMs, async () => {
    const url = new URL(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`);
    url.searchParams.set("fields", "id,mimeType,parents,thumbnailLink");
    url.searchParams.set("supportsAllDrives", "true");
    const res = await driveFetch(url);
    if (!res.ok) throw await toDriveError(res);
    return (await res.json()) as FileMeta;
  });
}

/**
 * Only files that live in one of the two configured portfolio folders — and
 * are images/videos — may be proxied. Prevents the proxy being used to read
 * arbitrary Drive files.
 */
async function assertPortfolioFile(meta: FileMeta): Promise<DriveKind> {
  const allowed = [getFolderId("graphics"), getFolderId("videos")].filter(Boolean) as string[];
  const inFolder = meta.parents?.some((p) => allowed.includes(p));
  const kind: DriveKind | null = meta.mimeType.startsWith("image/")
    ? "image"
    : meta.mimeType.startsWith("video/")
      ? "video"
      : null;
  if (!inFolder || !kind) {
    throw new DriveError("PERMISSION_DENIED", "File is not part of the portfolio.", 403);
  }
  return kind;
}

/* ───────────────────────────── thumbnail proxy ──────────────────────────── */

export async function fetchThumbnail(fileId: string, width: number): Promise<Response> {
  if (!/^[\w-]{10,}$/.test(fileId)) {
    throw new DriveError("FOLDER_NOT_FOUND", "Invalid file id.", 400);
  }
  if (!isConfigured()) return fetchPublicPortfolioAsset(fileId, width);
  // A fresh thumbnailLink is requested at most every minute.
  const meta = await getFileMeta(fileId, 60_000);
  await assertPortfolioFile(meta);
  if (!meta.thumbnailLink) {
    throw new DriveError("FOLDER_NOT_FOUND", "Drive has no thumbnail for this file yet.", 404);
  }
  const sized = meta.thumbnailLink.replace(/=s\d+$/, `=w${width}`);
  const headers: Record<string, string> = {};
  if (hasServiceAccount()) headers.Authorization = `Bearer ${await getServiceAccountToken()}`;
  let res: Response;
  try {
    res = await fetch(sized, { headers, cache: "no-store" });
  } catch {
    throw new DriveError("NETWORK_ERROR", "Could not reach Google Drive.", 502);
  }
  if (!res.ok) {
    // Stale link — drop cached meta so the next request refetches.
    memoryCache.delete(`meta:${fileId}`);
    throw new DriveError("UPSTREAM_ERROR", `Thumbnail fetch failed (${res.status}).`, 502);
  }
  return res;
}

/* ─────────────────────────── media proxy (images/video) ─────────────────── */

export async function fetchMedia(fileId: string, range: string | null): Promise<Response> {
  if (!/^[\w-]{10,}$/.test(fileId)) {
    throw new DriveError("FOLDER_NOT_FOUND", "Invalid file id.", 400);
  }
  if (!isConfigured()) return fetchPublicPortfolioAsset(fileId, undefined, range);
  const meta = await getFileMeta(fileId, META_TTL);
  await assertPortfolioFile(meta);

  const url = new URL(`${DRIVE_API}/files/${encodeURIComponent(fileId)}`);
  url.searchParams.set("alt", "media");
  url.searchParams.set("supportsAllDrives", "true");
  const res = await driveFetch(url, range ? { headers: { Range: range } } : {});
  if (!res.ok && res.status !== 206) throw await toDriveError(res);
  return res;
}

async function fetchPublicPortfolioAsset(
  fileId: string,
  thumbnailWidth?: number,
  range?: string | null,
): Promise<Response> {
  const [graphics, videos] = await Promise.all([
    getPublicFolderFiles("graphics"),
    getPublicFolderFiles("videos"),
  ]);
  const item = [...graphics, ...videos].find((file) => file.id === fileId);
  if (!item) {
    throw new DriveError("PERMISSION_DENIED", "File is not part of either public portfolio folder.", 403);
  }

  const url = new URL(thumbnailWidth === undefined ? "https://drive.google.com/uc" : "https://drive.google.com/thumbnail");
  url.searchParams.set("id", fileId);
  if (thumbnailWidth === undefined) url.searchParams.set("export", "download");
  else url.searchParams.set("sz", `w${thumbnailWidth}`);

  let response: Response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      headers: range ? { Range: range } : undefined,
    });
  } catch {
    throw new DriveError("NETWORK_ERROR", "Could not fetch this public Drive file.", 502);
  }
  if (!response.ok) {
    throw new DriveError("UPSTREAM_ERROR", `Google Drive file request returned ${response.status}.`, 502);
  }
  const expectedType = thumbnailWidth === undefined ? `${item.kind}/` : "image/";
  if (!response.headers.get("content-type")?.startsWith(expectedType)) {
    throw new DriveError("UPSTREAM_ERROR", "Google Drive returned an unexpected file type.", 502);
  }
  return response;
}
