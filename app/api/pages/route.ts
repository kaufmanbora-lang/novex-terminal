import { env } from "cloudflare:workers";
import { adminAuthErrorResponse, requireAdminRequest } from "../../server/admin-auth";

export const dynamic = "force-dynamic";

type RuntimeEnv = { DB: D1Database; ADMIN_PASSWORD?: string };

type PageRow = {
  id: string;
  slug: string;
  title: string;
  category: string;
  intro: string;
  body: string;
  image_url: string;
  gradient_from: string;
  gradient_to: string;
  published: number | boolean;
  created_at: string;
  updated_at: string;
};

type SitePage = {
  id: string;
  slug: string;
  title: string;
  category: string;
  intro: string;
  body: string;
  imageUrl: string;
  gradientFrom: string;
  gradientTo: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

type PageWrite = Omit<SitePage, "createdAt" | "updatedAt">;

const runtime = () => env as unknown as RuntimeEnv;

const RESERVED_SLUGS = new Set([
  "about",
  ...Array.from({ length: 6 }, (_, index) => `service-${index + 1}`),
  ...Array.from({ length: 6 }, (_, index) => `news-${index + 1}`),
]);

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

async function ensureTable() {
  const db = runtime().DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS site_pages (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      intro TEXT NOT NULL,
      body TEXT NOT NULL,
      image_url TEXT NOT NULL,
      gradient_from TEXT NOT NULL,
      gradient_to TEXT NOT NULL,
      published INTEGER DEFAULT 0 NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS site_pages_slug_unique ON site_pages (slug)"),
    db.prepare("CREATE INDEX IF NOT EXISTS site_pages_published_updated_idx ON site_pages (published, updated_at)"),
  ]);
}

function errorResponse(status: number, error: string, code: string, field?: string) {
  return Response.json({ error, code, ...(field ? { field } : {}) }, { status });
}

async function readJsonObject(request: Request) {
  let value: unknown;
  try {
    value = await request.json();
  } catch {
    return { response: errorResponse(400, "Тіло запиту має містити коректний JSON.", "INVALID_JSON") } as const;
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { response: errorResponse(400, "Тіло запиту має бути JSON-об’єктом.", "INVALID_BODY") } as const;
  }

  return { value: value as Record<string, unknown> } as const;
}

function requiredString(
  payload: Record<string, unknown>,
  field: string,
  maximumLength: number,
): { value: string } | { response: Response } {
  const rawValue = payload[field];
  if (typeof rawValue !== "string") {
    return { response: errorResponse(400, `Поле ${field} має бути рядком.`, "INVALID_FIELD", field) } as const;
  }

  const value = rawValue.trim();
  if (!value) {
    return { response: errorResponse(400, `Поле ${field} є обов’язковим.`, "REQUIRED_FIELD", field) } as const;
  }
  if (value.length > maximumLength) {
    return {
      response: errorResponse(
        400,
        `Поле ${field} має містити не більше ніж ${maximumLength} символів.`,
        "FIELD_TOO_LONG",
        field,
      ),
    } as const;
  }

  return { value } as const;
}

function validatePagePayload(payload: Record<string, unknown>): { data: PageWrite } | { response: Response } {
  const idResult = requiredString(payload, "id", 100);
  if ("response" in idResult) return idResult;
  if (!ID_PATTERN.test(idResult.value)) {
    return {
      response: errorResponse(
        400,
        "Поле id має починатися з літери або цифри й містити лише літери, цифри, дефіси або символи підкреслення.",
        "INVALID_ID",
        "id",
      ),
    } as const;
  }

  const slugResult = requiredString(payload, "slug", 80);
  if ("response" in slugResult) return slugResult;
  const rawSlug = payload.slug as string;
  if (rawSlug !== rawSlug.trim() || rawSlug !== rawSlug.toLowerCase() || !SLUG_PATTERN.test(slugResult.value)) {
    return {
      response: errorResponse(
        400,
        "Поле slug має містити лише малі латинські літери, цифри та одиночні дефіси.",
        "INVALID_SLUG",
        "slug",
      ),
    } as const;
  }
  if (RESERVED_SLUGS.has(slugResult.value)) {
    return {
      response: errorResponse(
        409,
        `Ідентифікатор slug \"${slugResult.value}\" зарезервовано для вбудованої сторінки.`,
        "RESERVED_SLUG",
        "slug",
      ),
    } as const;
  }

  const titleResult = requiredString(payload, "title", 160);
  if ("response" in titleResult) return titleResult;
  const categoryResult = requiredString(payload, "category", 80);
  if ("response" in categoryResult) return categoryResult;
  const introResult = requiredString(payload, "intro", 2_000);
  if ("response" in introResult) return introResult;
  const bodyResult = requiredString(payload, "body", 50_000);
  if ("response" in bodyResult) return bodyResult;
  const imageUrlResult = requiredString(payload, "imageUrl", 2_048);
  if ("response" in imageUrlResult) return imageUrlResult;
  if (!imageUrlResult.value.startsWith("/") && !imageUrlResult.value.startsWith("https://")) {
    return {
      response: errorResponse(
        400,
        "Поле imageUrl має бути шляхом від кореня сайту або HTTPS-адресою.",
        "INVALID_IMAGE_URL",
        "imageUrl",
      ),
    } as const;
  }

  const gradientFromResult = requiredString(payload, "gradientFrom", 7);
  if ("response" in gradientFromResult) return gradientFromResult;
  if (!HEX_COLOR_PATTERN.test(gradientFromResult.value)) {
    return {
      response: errorResponse(400, "Поле gradientFrom має містити шестизначний HEX-код кольору.", "INVALID_COLOR", "gradientFrom"),
    } as const;
  }

  const gradientToResult = requiredString(payload, "gradientTo", 7);
  if ("response" in gradientToResult) return gradientToResult;
  if (!HEX_COLOR_PATTERN.test(gradientToResult.value)) {
    return {
      response: errorResponse(400, "Поле gradientTo має містити шестизначний HEX-код кольору.", "INVALID_COLOR", "gradientTo"),
    } as const;
  }

  if (typeof payload.published !== "boolean") {
    return {
      response: errorResponse(400, "Поле published має бути логічним значенням.", "INVALID_FIELD", "published"),
    } as const;
  }

  const data: PageWrite = {
    id: idResult.value,
    slug: slugResult.value,
    title: titleResult.value,
    category: categoryResult.value,
    intro: introResult.value,
    body: bodyResult.value,
    imageUrl: imageUrlResult.value,
    gradientFrom: gradientFromResult.value.toLowerCase(),
    gradientTo: gradientToResult.value.toLowerCase(),
    published: payload.published,
  };

  return { data } as const;
}

function toSitePage(row: PageRow): SitePage {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    intro: row.intro,
    body: row.body,
    imageUrl: row.image_url,
    gradientFrom: row.gradient_from,
    gradientTo: row.gradient_to,
    published: row.published === true || row.published === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const selectColumns = `id, slug, title, category, intro, body, image_url,
  gradient_from, gradient_to, published, created_at, updated_at`;

export async function GET(request: Request) {
  const hasCredential = request.headers.has("x-admin-password");
  const auth = hasCredential ? await requireAdminRequest(request) : null;
  if (auth && !auth.ok) return adminAuthErrorResponse(auth);
  const includeUnpublished = auth?.ok === true;
  await ensureTable();
  const requestedSlug = new URL(request.url).searchParams.get("slug");
  if (requestedSlug !== null && (requestedSlug.length > 80 || !SLUG_PATTERN.test(requestedSlug))) {
    return errorResponse(400, "Параметр запиту slug має некоректний формат.", "INVALID_SLUG", "slug");
  }

  const rows = await runtime().DB.prepare(`SELECT ${selectColumns}
    FROM site_pages
    WHERE (? = 1 OR published = 1)
      AND (? IS NULL OR slug = ?)
    ORDER BY updated_at DESC, id ASC`)
    .bind(includeUnpublished ? 1 : 0, requestedSlug, requestedSlug)
    .all<PageRow>();

  return Response.json(
    { pages: (rows.results || []).map(toSitePage) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

async function upsertPage(request: Request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return adminAuthErrorResponse(auth);
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 100_000) return errorResponse(413, "Запит завеликий.", "PAYLOAD_TOO_LARGE");

  const parsed = await readJsonObject(request);
  if ("response" in parsed) return parsed.response;
  const validated = validatePagePayload(parsed.value);
  if ("response" in validated) return validated.response;

  await ensureTable();
  const db = runtime().DB;
  const { data } = validated;

  const slugOwner = await db.prepare("SELECT id FROM site_pages WHERE slug = ? LIMIT 1")
    .bind(data.slug)
    .first<{ id: string }>();
  if (slugOwner && slugOwner.id !== data.id) {
    return errorResponse(409, `Ідентифікатор slug \"${data.slug}\" уже використовується.`, "SLUG_CONFLICT", "slug");
  }

  const existing = await db.prepare("SELECT id FROM site_pages WHERE id = ? LIMIT 1")
    .bind(data.id)
    .first<{ id: string }>();
  const now = new Date().toISOString();

  try {
    await db.prepare(`INSERT INTO site_pages (
      id, slug, title, category, intro, body, image_url, gradient_from,
      gradient_to, published, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug = excluded.slug,
      title = excluded.title,
      category = excluded.category,
      intro = excluded.intro,
      body = excluded.body,
      image_url = excluded.image_url,
      gradient_from = excluded.gradient_from,
      gradient_to = excluded.gradient_to,
      published = excluded.published,
      updated_at = excluded.updated_at`)
      .bind(
        data.id,
        data.slug,
        data.title,
        data.category,
        data.intro,
        data.body,
        data.imageUrl,
        data.gradientFrom,
        data.gradientTo,
        data.published ? 1 : 0,
        now,
        now,
      )
      .run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/unique constraint|site_pages_slug_unique/i.test(message)) {
      return errorResponse(409, `Ідентифікатор slug \"${data.slug}\" уже використовується.`, "SLUG_CONFLICT", "slug");
    }
    throw error;
  }

  const row = await db.prepare(`SELECT ${selectColumns} FROM site_pages WHERE id = ? LIMIT 1`)
    .bind(data.id)
    .first<PageRow>();
  if (!row) {
    return errorResponse(500, "Сторінку збережено, але не вдалося прочитати її з бази даних.", "READ_AFTER_WRITE_FAILED");
  }

  return Response.json({ page: toSitePage(row) }, { status: existing ? 200 : 201 });
}

export async function POST(request: Request) {
  return upsertPage(request);
}

export async function PUT(request: Request) {
  return upsertPage(request);
}

export async function DELETE(request: Request) {
  const auth = await requireAdminRequest(request);
  if (!auth.ok) return adminAuthErrorResponse(auth);

  const parsed = await readJsonObject(request);
  if ("response" in parsed) return parsed.response;
  const idResult = requiredString(parsed.value, "id", 100);
  if ("response" in idResult) return idResult.response;
  if (!ID_PATTERN.test(idResult.value)) {
    return errorResponse(400, "Поле id має некоректний формат.", "INVALID_ID", "id");
  }

  await ensureTable();
  const result = await runtime().DB.prepare("DELETE FROM site_pages WHERE id = ?")
    .bind(idResult.value)
    .run();

  if (!Number(result.meta.changes || 0)) {
    return errorResponse(404, "Сторінку не знайдено.", "PAGE_NOT_FOUND", "id");
  }

  return Response.json({ ok: true, id: idResult.value });
}
