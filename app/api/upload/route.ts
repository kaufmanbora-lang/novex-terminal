import { env } from "cloudflare:workers";
import { adminAuthErrorResponse, requireAdminRequest } from "../../server/admin-auth";

export const dynamic = "force-dynamic";

type RuntimeEnv = { DB: D1Database; MEDIA: R2Bucket };
const runtime = () => env as unknown as RuntimeEnv;

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type SupportedImageType = keyof typeof imageTypes;

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value);
}

function readAscii(bytes: Uint8Array, start: number, length: number) {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

function detectedImageType(bytes: Uint8Array): SupportedImageType | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (readAscii(bytes, 0, 4) === "RIFF" && readAscii(bytes, 8, 4) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 8_500_000) return Response.json({ error: "Файл завеликий." }, { status: 413 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Некоректні дані завантаження." }, { status: 400 });
  }

  const file = form.get("file");
  const rawSlot = String(form.get("slot") || "");
  const slot = rawSlot.replace(/[^a-zA-Z0-9-_]/g, "");
  const declaredType = file instanceof File ? file.type.toLowerCase() : "";

  if (
    !(file instanceof File)
    || !slot
    || slot !== rawSlot
    || slot.length > 100
    || !(declaredType in imageTypes)
    || file.size <= 0
    || file.size > 8_000_000
  ) {
    return Response.json({ error: "Некоректне зображення." }, { status: 400 });
  }

  const signature = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const detectedType = detectedImageType(signature);
  if (!detectedType || detectedType !== declaredType) {
    return Response.json({ error: "Формат файлу не відповідає зображенню." }, { status: 400 });
  }

  const deferContentUpdate = request.headers.get("x-defer-content") === "true";
  const objectKey = `site-images/${slot}-${crypto.randomUUID()}.${imageTypes[detectedType]}`;
  await runtime().MEDIA.put(objectKey, file.stream(), {
    httpMetadata: { contentType: detectedType, cacheControl: "public, max-age=31536000, immutable" },
  });

  const value = `/api/media/${encodeURIComponent(objectKey)}?v=${Date.now()}`;
  if (!deferContentUpdate) {
    await runtime().DB.prepare(`CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`).run();
    await runtime().DB.prepare(`INSERT INTO site_content (key, value, updated_at)
      VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
      .bind(`image:${slot}`, value, new Date().toISOString()).run();
  }

  return Response.json({ url: value }, { headers: { "Cache-Control": "no-store" } });
}
