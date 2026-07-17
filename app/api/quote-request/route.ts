import { env } from "cloudflare:workers";
import { hasHumanSession } from "../../server/human-check";

export const dynamic = "force-dynamic";

type RuntimeEnv = {
  DB: D1Database;
  WEB3FORMS_ACCESS_KEY?: string;
};

type QuotePayload = {
  requestType?: unknown;
  companyName?: unknown;
  companyEdrpou?: unknown;
  contactName?: unknown;
  phone?: unknown;
  email?: unknown;
  cargoType?: unknown;
  cargoVolume?: unknown;
  transferType?: unknown;
  accumulationTons?: unknown;
  deliveryType?: unknown;
  vessels?: unknown;
  comment?: unknown;
  consent?: unknown;
  startedAt?: unknown;
  website?: unknown;
};

const runtime = () => env as unknown as RuntimeEnv;
const fallbackWeb3FormsAccessKey = "8a2d4eec-fbfb-4e0f-9abb-c9b322607d04";
const headers = { "Cache-Control": "no-store" };
const transferTypeLabels = {
  direct: "Пряма",
  storage: "Через склад",
} as const;
const deliveryTypeLabels = {
  auto: "Авто",
  rail: "Залізниця",
  both: "Авто та залізниця",
} as const;

async function ensureTables() {
  const db = runtime().DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS quote_requests (
      id TEXT PRIMARY KEY NOT NULL,
      company_name TEXT NOT NULL,
      company_account TEXT DEFAULT '' NOT NULL,
      company_edrpou TEXT,
      contact_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      cargo_type TEXT NOT NULL,
      cargo_volume TEXT NOT NULL,
      transfer_type TEXT DEFAULT '' NOT NULL,
      accumulation_tons TEXT DEFAULT '' NOT NULL,
      delivery_type TEXT DEFAULT '' NOT NULL,
      vessels_json TEXT NOT NULL,
      comment TEXT NOT NULL,
      status TEXT NOT NULL,
      ip_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS quote_rate_limits (
      key TEXT PRIMARY KEY NOT NULL,
      window_started_at TEXT NOT NULL,
      request_count INTEGER DEFAULT 0 NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS quote_requests_status_created_idx ON quote_requests (status, created_at)"),
    db.prepare("CREATE INDEX IF NOT EXISTS quote_requests_email_created_idx ON quote_requests (email, created_at)"),
  ]);
  const quoteColumns = await db.prepare("PRAGMA table_info(quote_requests)").all<{ name: string }>();
  const existingColumns = new Set(quoteColumns.results.map((column) => column.name));
  const requiredColumns = [
    ["company_edrpou", "TEXT"],
    ["transfer_type", "TEXT NOT NULL DEFAULT ''"],
    ["accumulation_tons", "TEXT NOT NULL DEFAULT ''"],
    ["delivery_type", "TEXT NOT NULL DEFAULT ''"],
  ] as const;
  for (const [name, definition] of requiredColumns) {
    if (existingColumns.has(name)) continue;
    await db.prepare(`ALTER TABLE quote_requests ADD COLUMN ${name} ${definition}`).run();
    existingColumns.add(name);
  }
}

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

function readString(value: unknown, name: string, maximum: number, minimum = 1) {
  if (typeof value !== "string") throw new Error(`${name}:invalid`);
  const normalized = value.trim();
  if (normalized.length < minimum || normalized.length > maximum) throw new Error(`${name}:invalid`);
  return normalized;
}

function readChoice<T extends Record<string, string>>(value: unknown, name: string, choices: T): keyof T & string {
  const choice = readString(value, name, 32);
  if (!Object.hasOwn(choices, choice)) throw new Error(`${name}:invalid`);
  return choice as keyof T & string;
}

function readAccumulationTons(value: unknown) {
  const normalized = readString(value, "accumulationTons", 32).replace(",", ".");
  if (!/^\d+(?:\.\d{1,3})?$/.test(normalized)) throw new Error("accumulationTons:invalid");
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000) throw new Error("accumulationTons:invalid");
  return normalized;
}

function validationError(field: string, message: string) {
  return Response.json({ ok: false, error: message, field }, { status: 400, headers });
}

async function consumeRateLimit(ipHash: string) {
  const db = runtime().DB;
  const key = `quote:${ipHash}`;
  const now = new Date();
  const existing = await db.prepare("SELECT window_started_at, request_count FROM quote_rate_limits WHERE key = ?")
    .bind(key)
    .first<{ window_started_at: string; request_count: number }>();
  const windowStarted = existing ? new Date(existing.window_started_at) : null;
  const currentWindow = windowStarted && now.getTime() - windowStarted.getTime() < 15 * 60 * 1000;

  if (currentWindow && existing && existing.request_count >= 5) return false;
  if (currentWindow && existing) {
    await db.prepare("UPDATE quote_rate_limits SET request_count = request_count + 1, updated_at = ? WHERE key = ?")
      .bind(now.toISOString(), key)
      .run();
  } else {
    await db.prepare(`INSERT INTO quote_rate_limits (key, window_started_at, request_count, updated_at)
      VALUES (?, ?, 1, ?)
      ON CONFLICT(key) DO UPDATE SET window_started_at = excluded.window_started_at,
        request_count = 1, updated_at = excluded.updated_at`)
      .bind(key, now.toISOString(), now.toISOString())
      .run();
  }
  return true;
}

export async function POST(request: Request) {
  await ensureTables();
  if (!await hasHumanSession(request)) {
    return Response.json({ ok: false, error: "Спочатку пройдіть перевірку «Я не робот» при вході на сайт." }, { status: 403, headers });
  }
  let payload: QuotePayload;
  try {
    payload = await request.json() as QuotePayload;
  } catch {
    return Response.json({ ok: false, error: "Некоректний формат заявки." }, { status: 400, headers });
  }

  if (typeof payload.website === "string" && payload.website.trim()) {
    return Response.json({ ok: true }, { headers });
  }
  const startedAt = typeof payload.startedAt === "number" ? payload.startedAt : 0;
  const elapsed = Date.now() - startedAt;
  if (!startedAt || elapsed < 3_000 || elapsed > 2 * 60 * 60 * 1000) {
    return Response.json({ ok: false, error: "Оновіть сторінку та заповніть форму ще раз." }, { status: 400, headers });
  }

  const ipHash = await sha256(clientAddress(request));
  if (!await consumeRateLimit(ipHash)) {
    return Response.json({ ok: false, error: "Забагато спроб. Спробуйте ще раз через 15 хвилин." }, { status: 429, headers });
  }

  let companyName: string;
  let companyEdrpou: string;
  let contactName: string;
  let phone: string;
  let email: string;
  let cargoType: string;
  let cargoVolume: string;
  let transferType: keyof typeof transferTypeLabels;
  let accumulationTons: string;
  let deliveryType: keyof typeof deliveryTypeLabels;
  let comment: string;
  let vessels: string[];
  const requestType = payload.requestType === "application" ? "application" : "quote";
  try {
    companyName = readString(payload.companyName, "companyName", 160, 2);
    companyEdrpou = readString(payload.companyEdrpou, "companyEdrpou", 8, 8);
    contactName = readString(payload.contactName, "contactName", 120, 2);
    phone = readString(payload.phone, "phone", 40, 7);
    email = readString(payload.email, "email", 160, 5).toLowerCase();
    cargoType = readString(payload.cargoType, "cargoType", 120, 2);
    cargoVolume = readString(payload.cargoVolume, "cargoVolume", 40, 1);
    transferType = readChoice(payload.transferType, "transferType", transferTypeLabels);
    accumulationTons = readAccumulationTons(payload.accumulationTons);
    deliveryType = readChoice(payload.deliveryType, "deliveryType", deliveryTypeLabels);
    comment = typeof payload.comment === "string" ? payload.comment.trim().slice(0, 3_000) : "";
    if (!Array.isArray(payload.vessels) || payload.vessels.length > 5) throw new Error("vessels:invalid");
    vessels = payload.vessels.flatMap((vessel) => {
      if (typeof vessel !== "string") throw new Error("vessels:invalid");
      return vessel.trim() ? [readString(vessel, "vessels", 120, 2)] : [];
    });
  } catch (error) {
    const field = error instanceof Error ? error.message.split(":")[0] : "form";
    return validationError(field, "Перевірте обов’язкові поля та спробуйте ще раз.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return validationError("email", "Вкажіть коректну електронну пошту.");
  if (!/^\d{8}$/.test(companyEdrpou)) return validationError("companyEdrpou", "Код ЄДРПОУ має містити рівно 8 цифр.");
  if (payload.consent !== true) return validationError("consent", "Потрібна згода на обробку даних.");

  const idPrefix = requestType === "application" ? "AP" : "QR";
  const id = `${idPrefix}-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const now = new Date().toISOString();
  const vesselsText = vessels.length ? vessels.map((vessel, index) => `${index + 1}. ${vessel}`).join("\n") : "Не вказано";
  const db = runtime().DB;
  await db.prepare(`INSERT INTO quote_requests (
    id, company_name, company_account, company_edrpou, contact_name, phone, email,
    cargo_type, cargo_volume, transfer_type, accumulation_tons, delivery_type,
    vessels_json, comment, status, ip_hash, created_at, updated_at
  ) VALUES (?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received', ?, ?, ?)`)
    .bind(id, companyName, companyEdrpou, contactName, phone, email, cargoType, cargoVolume, transferType, accumulationTons, deliveryType, JSON.stringify(vessels), comment, ipHash, now, now)
    .run();

  const accessKey = runtime().WEB3FORMS_ACCESS_KEY || fallbackWeb3FormsAccessKey;
  try {
    const delivery = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `${requestType === "application" ? "Нова заявка" : "Запит на розрахунок"} ${id} — ${companyName}`,
        from_name: "Сайт Novex Terminal",
        email,
        "Тип звернення": requestType === "application" ? "Залишити заявку" : "Отримати розрахунок",
        "Номер заявки": id,
        "Компанія": companyName,
        "Код ЄДРПОУ": companyEdrpou,
        "Контактна особа": contactName,
        "Телефон": phone,
        "Тип вантажу": cargoType,
        "Обсяг": cargoVolume,
        "Тип перевалки": transferTypeLabels[transferType],
        "Обсяг накопичення, тонн": accumulationTons,
        "Тип доставки": deliveryTypeLabels[deliveryType],
        "Судна": vesselsText,
        "Коментар": comment || "—",
      }),
    });
    const deliveryResult = await delivery.json().catch(() => ({})) as { success?: boolean };
    if (!delivery.ok || deliveryResult.success !== true) throw new Error("delivery_failed");
    await db.prepare("UPDATE quote_requests SET status = 'sent', updated_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
  } catch {
    await db.prepare("UPDATE quote_requests SET status = 'delivery_failed', updated_at = ? WHERE id = ?").bind(new Date().toISOString(), id).run();
    return Response.json({ ok: false, error: "Заявку збережено, але повідомлення не надіслано. Зателефонуйте нам або повторіть спробу пізніше.", requestNumber: id }, { status: 502, headers });
  }

  return Response.json({ ok: true, requestNumber: id }, { status: 201, headers });
}
