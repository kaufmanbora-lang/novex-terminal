import { env } from "cloudflare:workers";

type RuntimeEnv = { DB: D1Database; ADMIN_PASSWORD?: string };

export type AdminAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 403 | 429; retryAfterSeconds?: number };

const ATTEMPT_LIMIT = 8;
const WINDOW_MILLISECONDS = 15 * 60 * 1_000;
const runtime = () => env as unknown as RuntimeEnv;
const encoder = new TextEncoder();

async function digest(value: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function fixedTimeEqual(left: string, right: string) {
  const [leftDigest, rightDigest] = await Promise.all([digest(left), digest(right)]);
  let difference = leftDigest.length ^ rightDigest.length;
  const length = Math.max(leftDigest.length, rightDigest.length);

  for (let index = 0; index < length; index += 1) {
    difference |= (leftDigest[index] || 0) ^ (rightDigest[index] || 0);
  }

  return difference === 0;
}

function hasTrustedOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function clientAddress(request: Request) {
  return request.headers.get("cf-connecting-ip")
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
}

async function attemptKey(request: Request) {
  const bytes = await digest(`admin-login:${clientAddress(request)}`);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function ensureAttemptTable() {
  const db = runtime().DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS admin_auth_limits (
      key TEXT PRIMARY KEY NOT NULL,
      window_started_at TEXT NOT NULL,
      failure_count INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS admin_auth_limits_updated_idx ON admin_auth_limits (updated_at)"),
  ]);
}

async function recordFailure(request: Request) {
  await ensureAttemptTable();

  const key = await attemptKey(request);
  const now = new Date();
  const nowIso = now.toISOString();
  const cutoffIso = new Date(now.getTime() - WINDOW_MILLISECONDS).toISOString();
  const row = await runtime().DB.prepare(`INSERT INTO admin_auth_limits (key, window_started_at, failure_count, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      window_started_at = CASE
        WHEN admin_auth_limits.window_started_at <= ? THEN excluded.window_started_at
        ELSE admin_auth_limits.window_started_at
      END,
      failure_count = CASE
        WHEN admin_auth_limits.window_started_at <= ? THEN 1
        ELSE MIN(admin_auth_limits.failure_count + 1, ?)
      END,
      updated_at = excluded.updated_at
    RETURNING window_started_at, failure_count`)
    .bind(key, nowIso, 1, nowIso, cutoffIso, cutoffIso, ATTEMPT_LIMIT)
    .first<{ window_started_at: string; failure_count: number }>();
  if (!row) throw new Error("Admin authentication rate limit was not persisted.");

  const cleanupProbe = new Uint8Array(1);
  crypto.getRandomValues(cleanupProbe);
  if (cleanupProbe[0] === 0) {
    const staleBefore = new Date(now.getTime() - 24 * 60 * 60 * 1_000).toISOString();
    await runtime().DB.prepare("DELETE FROM admin_auth_limits WHERE updated_at < ?").bind(staleBefore).run();
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((Date.parse(row.window_started_at) + WINDOW_MILLISECONDS - now.getTime()) / 1_000),
  );

  return { blocked: Number(row.failure_count) >= ATTEMPT_LIMIT, retryAfterSeconds };
}

export async function isAdminRequest(request: Request) {
  if (!hasTrustedOrigin(request)) return false;
  const expected = runtime().ADMIN_PASSWORD || "";
  const provided = request.headers.get("x-admin-password") || "";
  return Boolean(expected && provided) && fixedTimeEqual(provided, expected);
}

export async function requireAdminRequest(request: Request): Promise<AdminAuthResult> {
  if (!hasTrustedOrigin(request)) return { ok: false, status: 403 };
  if (await isAdminRequest(request)) return { ok: true };

  const attempt = await recordFailure(request);
  if (attempt.blocked) {
    return { ok: false, status: 429, retryAfterSeconds: attempt.retryAfterSeconds };
  }

  return { ok: false, status: 401 };
}

export function adminAuthErrorResponse(result: Exclude<AdminAuthResult, { ok: true }>) {
  const message = result.status === 429
    ? "Забагато невдалих спроб. Спробуйте пізніше."
    : result.status === 403
      ? "Запит заблоковано."
      : "Неавторизований запит.";
  const headers = result.retryAfterSeconds
    ? { "Retry-After": String(result.retryAfterSeconds), "Cache-Control": "no-store" }
    : { "Cache-Control": "no-store" };

  return Response.json({ error: message }, { status: result.status, headers });
}
