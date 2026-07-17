import { env } from "cloudflare:workers";
import { adminAuthErrorResponse, requireAdminRequest } from "../../server/admin-auth";
import { SERVICE_CONTENT, serviceContentKey } from "../../service-content";

export const dynamic = "force-dynamic";

type RuntimeEnv = { DB: D1Database; ADMIN_PASSWORD?: string };
const runtime = () => env as unknown as RuntimeEnv;

const EDITABLE_KEYS = new Set([
  "text:hero-title-v4",
  "text:hero-sub-v4",
  "image:hero-company-v2",
  "text:about-title-v2",
  "text:about-text-v3",
  "text:about-team-v1",
  "image:about-company-v1",
  "text:contact-email-v1",
  "text:contact-phone-v1",
  "text:contact-location-v1",
  "text:why-v2",
  "text:why-summary-v1",
  "text:process-title-v2",
  "text:principles-title-v1",
  ...Array.from({ length: 4 }, (_, index) => [
    `text:fact-v2-${index}`,
    `text:fact-sub-v2-${index}`,
  ]).flat(),
  ...Array.from({ length: 6 }, (_, index) => [
    `text:adv-v2-${index}`,
    `text:adv-sub-v2-${index}`,
    `text:step-v2-${index}`,
  ]).flat(),
  ...Array.from({ length: 5 }, (_, index) => [
    `text:principle-title-v1-${index}`,
    `text:principle-text-v1-${index}`,
  ]).flat(),
  "video-url",
  "news:data-v1",
  "partners:data-v1",
  "countries:data-v1",
  ...SERVICE_CONTENT.flatMap((service) => [
    serviceContentKey("text", service.titleId),
    serviceContentKey("text", service.descriptionId),
    serviceContentKey("image", service.imageId),
  ]),
]);

function maximumValueLength(key: string) {
  if (key === "news:data-v1" || key === "partners:data-v1" || key === "countries:data-v1") return 500_000;
  return 20_000;
}

async function ensureTable() {
  await runtime().DB.prepare(`CREATE TABLE IF NOT EXISTS site_content (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`).run();
}

function publicValue(key: string, value: string) {
  if (key !== "news:data-v1" && key !== "partners:data-v1" && key !== "countries:data-v1") return value;

  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return "[]";
    return JSON.stringify(parsed.filter((item) => (
      Boolean(item)
      && typeof item === "object"
      && (item as { published?: boolean }).published === true
    )));
  } catch {
    return "[]";
  }
}

export async function GET(request: Request) {
  const hasCredential = request.headers.has("x-admin-password");
  const auth = hasCredential ? await requireAdminRequest(request) : null;
  if (auth && !auth.ok) return adminAuthErrorResponse(auth);
  const includeDrafts = auth?.ok === true;
  await ensureTable();
  const rows = await runtime().DB.prepare("SELECT key, value FROM site_content").all<{ key: string; value: string }>();
  return Response.json(Object.fromEntries((rows.results || []).map((row) => [
    row.key,
    includeDrafts ? row.value : publicValue(row.key, row.value),
  ])), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return adminAuthErrorResponse(auth);
  return Response.json({ ok: true });
}

export async function PUT(request: Request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return adminAuthErrorResponse(auth);
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 5_000_000) return Response.json({ error: "Запит завеликий." }, { status: 413 });
  let body: { key?: string; value?: string; items?: Record<string, unknown> };
  try {
    body = await request.json() as typeof body;
  } catch {
    return Response.json({ error: "Некоректні дані вмісту" }, { status: 400 });
  }

  const entries = body.items && typeof body.items === "object" && !Array.isArray(body.items)
    ? Object.entries(body.items)
    : body.key && typeof body.value === "string"
      ? [[body.key, body.value] as [string, unknown]]
      : [];

  if (
    !entries.length
    || entries.length > 100
    || entries.some(([key, value]) => !EDITABLE_KEYS.has(key) || typeof value !== "string" || value.length > maximumValueLength(key))
  ) {
    return Response.json({ error: "Некоректні дані вмісту" }, { status: 400 });
  }

  await ensureTable();
  const updatedAt = new Date().toISOString();
  await runtime().DB.batch(entries.map(([key, value]) => runtime().DB.prepare(`INSERT INTO site_content (key, value, updated_at)
    VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
    .bind(key, value as string, updatedAt)));
  return Response.json({ ok: true, count: entries.length });
}
