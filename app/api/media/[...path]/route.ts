import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

type RuntimeEnv = { MEDIA: R2Bucket };

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function notFound() {
  return new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const segments = path.flatMap((segment) => segment.split("/"));
  if (
    segments.length < 2
    || segments[0] !== "site-images"
    || segments.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("\0"))
  ) {
    return notFound();
  }

  const key = segments.join("/");
  const object = await (env as unknown as RuntimeEnv).MEDIA.get(key);
  if (!object) return notFound();

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  const contentType = (headers.get("Content-Type") || "").split(";", 1)[0].trim().toLowerCase();
  if (!allowedImageTypes.has(contentType)) return notFound();

  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("Content-Disposition", "inline");
  headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("ETag", object.httpEtag);
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(object.body, { headers });
}
