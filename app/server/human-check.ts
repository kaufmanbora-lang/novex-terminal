import { env } from "cloudflare:workers";

type RuntimeEnv = { DB: D1Database };
type HumanChallengeRow = { ip_hash: string; created_at: string; expires_at: string };

const runtime = () => env as unknown as RuntimeEnv;
const HUMAN_COOKIE = "novex_human";
const SESSION_LIFETIME_SECONDS = 7 * 24 * 60 * 60;

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function clientAddress(request: Request) {
  return request.headers.get("cf-connecting-ip")
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
}

function readCookie(request: Request, name: string) {
  const cookieHeader = request.headers.get("cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const [key, ...valueParts] = part.trim().split("=");
    if (key === name) return decodeURIComponent(valueParts.join("="));
  }
  return "";
}

export async function ensureHumanCheckTables() {
  const db = runtime().DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS human_check_challenges (
      id TEXT PRIMARY KEY NOT NULL,
      ip_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS human_check_sessions (
      token_hash TEXT PRIMARY KEY NOT NULL,
      ip_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS human_check_challenges_expires_idx ON human_check_challenges (expires_at)"),
    db.prepare("CREATE INDEX IF NOT EXISTS human_check_sessions_expires_idx ON human_check_sessions (expires_at)"),
  ]);
}

export async function getHumanSessionExpiresAt(request: Request) {
  const token = readCookie(request, HUMAN_COOKIE);
  if (!token || token.length > 200) return false;
  await ensureHumanCheckTables();
  const tokenHash = await sha256(token);
  const row = await runtime().DB.prepare("SELECT ip_hash, expires_at FROM human_check_sessions WHERE token_hash = ?")
    .bind(tokenHash)
    .first<{ ip_hash: string; expires_at: string }>();
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return false;
  if (row.ip_hash !== await sha256(clientAddress(request))) return false;
  return new Date(row.expires_at).getTime();
}

export async function hasHumanSession(request: Request) {
  return Boolean(await getHumanSessionExpiresAt(request));
}

export async function createHumanChallenge(request: Request) {
  await ensureHumanCheckTables();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
  const id = crypto.randomUUID();
  const ipHash = await sha256(clientAddress(request));
  const db = runtime().DB;
  await db.batch([
    db.prepare("DELETE FROM human_check_challenges WHERE expires_at < ?").bind(now.toISOString()),
    db.prepare("DELETE FROM human_check_sessions WHERE expires_at < ?").bind(now.toISOString()),
    db.prepare(`INSERT INTO human_check_challenges (id, ip_hash, created_at, expires_at)
      VALUES (?, ?, ?, ?)`)
      .bind(id, ipHash, now.toISOString(), expiresAt.toISOString()),
  ]);
  return id;
}

export async function verifyHumanChallenge(request: Request, challengeId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(challengeId)) return null;
  await ensureHumanCheckTables();
  const db = runtime().DB;
  const row = await db.prepare("SELECT ip_hash, created_at, expires_at FROM human_check_challenges WHERE id = ?")
    .bind(challengeId)
    .first<HumanChallengeRow>();
  await db.prepare("DELETE FROM human_check_challenges WHERE id = ?").bind(challengeId).run();
  if (!row) return null;

  const now = Date.now();
  const createdAt = new Date(row.created_at).getTime();
  const expiresAt = new Date(row.expires_at).getTime();
  const ipHash = await sha256(clientAddress(request));
  if (row.ip_hash !== ipHash || expiresAt <= now || now - createdAt < 500) return null;

  const token = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  const tokenHash = await sha256(token);
  const sessionExpiresAt = new Date(now + SESSION_LIFETIME_SECONDS * 1000);
  await db.prepare(`INSERT INTO human_check_sessions (token_hash, ip_hash, created_at, expires_at)
    VALUES (?, ?, ?, ?)`)
    .bind(tokenHash, ipHash, new Date(now).toISOString(), sessionExpiresAt.toISOString())
    .run();

  return {
    expiresAt: sessionExpiresAt.getTime(),
    cookie: `${HUMAN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_LIFETIME_SECONDS}; HttpOnly; Secure; SameSite=Lax`,
  };
}
