import { createFileRoute } from "@tanstack/react-router";
import { bookObjectKey } from "@/server/books.server";

const READER_HEADER = "x-khatir-reader";

type BookObject = {
  body: ReadableStream;
  size: number;
};

type BookBucket = {
  head(key: string): Promise<{ size: number } | null>;
  get(
    key: string,
    options?: { range?: { offset: number; length: number } },
  ): Promise<BookObject | null>;
};

export const Route = createFileRoute("/api/library/$bookId")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        if (!isReaderRequest(request)) {
          return new Response("Not found", { status: 404 });
        }

        const key = bookObjectKey(params.bookId);
        if (!key) return new Response("Not found", { status: 404 });

        const bucket = bookBucket(request);
        if (bucket) return readFromBucket(bucket, key, request);
        return readLocalBook(params.bookId, request);
      },
    },
  },
});

function isReaderRequest(request: Request) {
  if (request.headers.get("sec-fetch-dest") === "document") return false;
  return request.headers.get(READER_HEADER) === "1";
}

async function readLocalBook(id: string, request: Request) {
  if (!/^[a-z0-9-]+$/.test(id)) return new Response("Not found", { status: 404 });
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = path.join(process.cwd(), "src", "server", "book-files", `${id}.pdf`);
    const data = await fs.readFile(filePath);
    return bytesResponse(data, request);
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

function bytesResponse(data: Uint8Array, request: Request) {
  const total = data.byteLength;
  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) {
    return new Response(copyBytes(data), { status: 200, headers: responseHeaders(total) });
  }
  const parsed = parseRange(rangeHeader, total);
  if (!parsed) {
    const headers = responseHeaders(total);
    headers.set("content-range", `bytes */${total}`);
    return new Response(null, { status: 416, headers });
  }
  const slice = data.slice(parsed.start, parsed.end + 1);
  const headers = responseHeaders(slice.byteLength);
  headers.set("content-range", `bytes ${parsed.start}-${parsed.end}/${total}`);
  return new Response(copyBytes(slice), { status: 206, headers });
}

function copyBytes(data: Uint8Array) {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy.buffer;
}

function bookBucket(request: Request): BookBucket | null {
  const fromRuntime = (request as Request & {
    runtime?: { cloudflare?: { env?: { KHATIRTRADER_BOOKS?: BookBucket } } };
  }).runtime?.cloudflare?.env?.KHATIRTRADER_BOOKS;
  if (fromRuntime) return fromRuntime;

  const fromEnv = (globalThis as { __env__?: { KHATIRTRADER_BOOKS?: BookBucket } }).__env__
    ?.KHATIRTRADER_BOOKS;
  return fromEnv ?? null;
}

async function readFromBucket(bucket: BookBucket, key: string, request: Request) {
  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) {
    const object = await bucket.get(key);
    if (!object) return new Response("Not found", { status: 404 });
    return new Response(object.body, { status: 200, headers: responseHeaders(object.size) });
  }

  const head = await bucket.head(key);
  if (!head) return new Response("Not found", { status: 404 });
  const total = head.size;
  const parsed = parseRange(rangeHeader, total);
  if (!parsed) {
    const headers = responseHeaders(total);
    headers.set("content-range", `bytes */${total}`);
    return new Response(null, { status: 416, headers });
  }

  const length = parsed.end - parsed.start + 1;
  const object = await bucket.get(key, { range: { offset: parsed.start, length } });
  if (!object) return new Response("Not found", { status: 404 });
  const headers = responseHeaders(length);
  headers.set("content-range", `bytes ${parsed.start}-${parsed.end}/${total}`);
  return new Response(object.body, { status: 206, headers });
}

function responseHeaders(length: number) {
  return new Headers({
    "accept-ranges": "bytes",
    "cache-control": "private, no-store",
    "content-disposition": "inline",
    "content-length": String(length),
    "content-type": "application/octet-stream",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
  });
}

function parseRange(header: string, total: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  const startText = match?.[1] ?? "";
  const endText = match?.[2] ?? "";
  const start = startText ? Number(startText) : 0;
  const end = endText ? Number(endText) : total - 1;
  if (!match || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > end || start >= total) {
    return null;
  }
  return { start, end: Math.min(end, total - 1) };
}
