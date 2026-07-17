import { env } from "cloudflare:workers";

export const dynamic = "force-dynamic";

type RuntimeEnv = { DB: D1Database };
type BindValue = string | number | null;
type SeedRow = BindValue[];

const runtime = () => env as unknown as RuntimeEnv;

const TABLE_DDL = [
  `CREATE TABLE IF NOT EXISTS portal_users (
    id TEXT PRIMARY KEY NOT NULL,
    auth_issuer TEXT NOT NULL,
    auth_subject TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    user_type TEXT NOT NULL,
    locale TEXT DEFAULT 'uk' NOT NULL,
    status TEXT NOT NULL,
    last_login_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_clients (
    id TEXT PRIMARY KEY NOT NULL,
    legal_name TEXT NOT NULL,
    display_name TEXT NOT NULL,
    edrpou TEXT,
    vat_number TEXT,
    billing_email TEXT NOT NULL,
    phone TEXT NOT NULL,
    legal_address TEXT NOT NULL,
    status TEXT NOT NULL,
    account_manager_user_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    archived_at TEXT,
    FOREIGN KEY (account_manager_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_memberships (
    client_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    status TEXT NOT NULL,
    invited_by_user_id TEXT,
    invited_at TEXT,
    accepted_at TEXT,
    PRIMARY KEY (client_id, user_id),
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES portal_users(id) ON DELETE CASCADE,
    FOREIGN KEY (invited_by_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_contracts (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    contract_number TEXT NOT NULL,
    title TEXT NOT NULL,
    currency TEXT NOT NULL,
    payment_terms_days INTEGER NOT NULL,
    credit_limit_minor INTEGER NOT NULL,
    signed_at TEXT,
    valid_from TEXT NOT NULL,
    valid_to TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT
  )`,
  `CREATE TABLE IF NOT EXISTS portal_service_requests (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    contract_id TEXT,
    request_number TEXT NOT NULL,
    created_by_user_id TEXT,
    service_type TEXT NOT NULL,
    cargo_type TEXT NOT NULL,
    planned_weight_kg INTEGER NOT NULL,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    transport_type TEXT NOT NULL,
    desired_start_at TEXT NOT NULL,
    desired_finish_at TEXT NOT NULL,
    client_notes TEXT,
    internal_notes TEXT,
    status TEXT NOT NULL,
    submitted_at TEXT,
    approved_at TEXT,
    version INTEGER DEFAULT 1 NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (contract_id) REFERENCES portal_contracts(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_cargo_lots (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    request_id TEXT NOT NULL,
    lot_number TEXT NOT NULL,
    crop_type TEXT NOT NULL,
    crop_grade TEXT,
    harvest_year INTEGER NOT NULL,
    country_of_origin TEXT NOT NULL,
    planned_weight_kg INTEGER NOT NULL,
    received_weight_kg INTEGER DEFAULT 0 NOT NULL,
    shipped_weight_kg INTEGER DEFAULT 0 NOT NULL,
    warehouse_location TEXT,
    vessel_name TEXT,
    planned_start_at TEXT NOT NULL,
    planned_finish_at TEXT NOT NULL,
    forecast_finish_at TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (request_id) REFERENCES portal_service_requests(id) ON DELETE RESTRICT
  )`,
  `CREATE TABLE IF NOT EXISTS portal_lot_stages (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    lot_id TEXT NOT NULL,
    template_id TEXT,
    sequence INTEGER NOT NULL,
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    progress_percent INTEGER DEFAULT 0 NOT NULL,
    planned_start_at TEXT,
    planned_finish_at TEXT,
    forecast_finish_at TEXT,
    actual_start_at TEXT,
    actual_finish_at TEXT,
    responsible_user_id TEXT,
    delay_reason TEXT,
    client_comment TEXT,
    internal_comment TEXT,
    version INTEGER DEFAULT 1 NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (lot_id) REFERENCES portal_cargo_lots(id) ON DELETE CASCADE,
    FOREIGN KEY (responsible_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_price_quotes (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    request_id TEXT NOT NULL,
    contract_id TEXT,
    quote_number TEXT NOT NULL,
    revision INTEGER NOT NULL,
    currency TEXT NOT NULL,
    subtotal_minor INTEGER NOT NULL,
    discount_minor INTEGER DEFAULT 0 NOT NULL,
    vat_minor INTEGER DEFAULT 0 NOT NULL,
    total_minor INTEGER NOT NULL,
    valid_until TEXT NOT NULL,
    status TEXT NOT NULL,
    issued_at TEXT,
    accepted_at TEXT,
    accepted_by_user_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (request_id) REFERENCES portal_service_requests(id) ON DELETE RESTRICT,
    FOREIGN KEY (contract_id) REFERENCES portal_contracts(id) ON DELETE SET NULL,
    FOREIGN KEY (accepted_by_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_invoices (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    contract_id TEXT,
    request_id TEXT,
    invoice_number TEXT NOT NULL,
    currency TEXT NOT NULL,
    subtotal_minor INTEGER NOT NULL,
    vat_minor INTEGER DEFAULT 0 NOT NULL,
    total_minor INTEGER NOT NULL,
    paid_minor INTEGER DEFAULT 0 NOT NULL,
    balance_minor INTEGER NOT NULL,
    issued_at TEXT,
    due_at TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (contract_id) REFERENCES portal_contracts(id) ON DELETE SET NULL,
    FOREIGN KEY (request_id) REFERENCES portal_service_requests(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_documents (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    contract_id TEXT,
    request_id TEXT,
    lot_id TEXT,
    invoice_id TEXT,
    document_type TEXT NOT NULL,
    title TEXT NOT NULL,
    visibility TEXT NOT NULL,
    status TEXT NOT NULL,
    valid_from TEXT,
    valid_until TEXT,
    created_by_user_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (contract_id) REFERENCES portal_contracts(id) ON DELETE SET NULL,
    FOREIGN KEY (request_id) REFERENCES portal_service_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (lot_id) REFERENCES portal_cargo_lots(id) ON DELETE SET NULL,
    FOREIGN KEY (invoice_id) REFERENCES portal_invoices(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_document_versions (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    document_id TEXT NOT NULL,
    version_number INTEGER NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    r2_key TEXT,
    checksum_sha256 TEXT,
    scan_status TEXT NOT NULL,
    uploaded_by_user_id TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (document_id) REFERENCES portal_documents(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by_user_id) REFERENCES portal_users(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_quality_tests (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    lot_id TEXT NOT NULL,
    sampled_at TEXT NOT NULL,
    tested_at TEXT,
    moisture_bps INTEGER,
    impurity_bps INTEGER,
    protein_bps INTEGER,
    test_result TEXT NOT NULL,
    laboratory_name TEXT NOT NULL,
    certificate_document_id TEXT,
    client_comment TEXT,
    internal_comment TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (lot_id) REFERENCES portal_cargo_lots(id) ON DELETE CASCADE,
    FOREIGN KEY (certificate_document_id) REFERENCES portal_documents(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_activity_events (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    actor_user_id TEXT,
    request_id TEXT,
    lot_id TEXT,
    contract_id TEXT,
    invoice_id TEXT,
    message TEXT NOT NULL,
    metadata_json TEXT DEFAULT '{}' NOT NULL,
    visible_to_client INTEGER DEFAULT 1 NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE RESTRICT,
    FOREIGN KEY (actor_user_id) REFERENCES portal_users(id) ON DELETE SET NULL,
    FOREIGN KEY (request_id) REFERENCES portal_service_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (lot_id) REFERENCES portal_cargo_lots(id) ON DELETE SET NULL,
    FOREIGN KEY (contract_id) REFERENCES portal_contracts(id) ON DELETE SET NULL,
    FOREIGN KEY (invoice_id) REFERENCES portal_invoices(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portal_notifications (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    event_id TEXT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    action_url TEXT,
    read_at TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (client_id) REFERENCES portal_clients(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES portal_users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES portal_activity_events(id) ON DELETE SET NULL
  )`,
] as const;

const INDEX_DDL = [
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_users_auth_identity_unique ON portal_users (auth_issuer, auth_subject)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_users_email_unique ON portal_users (email)",
  "CREATE INDEX IF NOT EXISTS portal_users_type_status_idx ON portal_users (user_type, status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_clients_edrpou_unique ON portal_clients (edrpou)",
  "CREATE INDEX IF NOT EXISTS portal_clients_status_idx ON portal_clients (status)",
  "CREATE INDEX IF NOT EXISTS portal_clients_account_manager_idx ON portal_clients (account_manager_user_id)",
  "CREATE INDEX IF NOT EXISTS portal_memberships_user_status_idx ON portal_memberships (user_id, status)",
  "CREATE INDEX IF NOT EXISTS portal_memberships_client_role_idx ON portal_memberships (client_id, role)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_contracts_client_number_unique ON portal_contracts (client_id, contract_number)",
  "CREATE INDEX IF NOT EXISTS portal_contracts_client_status_idx ON portal_contracts (client_id, status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_requests_client_number_unique ON portal_service_requests (client_id, request_number)",
  "CREATE INDEX IF NOT EXISTS portal_requests_client_status_created_idx ON portal_service_requests (client_id, status, created_at)",
  "CREATE INDEX IF NOT EXISTS portal_requests_contract_idx ON portal_service_requests (contract_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_lots_client_number_unique ON portal_cargo_lots (client_id, lot_number)",
  "CREATE INDEX IF NOT EXISTS portal_lots_client_status_updated_idx ON portal_cargo_lots (client_id, status, updated_at)",
  "CREATE INDEX IF NOT EXISTS portal_lots_request_idx ON portal_cargo_lots (request_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_lot_stages_lot_sequence_unique ON portal_lot_stages (lot_id, sequence)",
  "CREATE INDEX IF NOT EXISTS portal_lot_stages_lot_sequence_idx ON portal_lot_stages (lot_id, sequence)",
  "CREATE INDEX IF NOT EXISTS portal_lot_stages_client_status_finish_idx ON portal_lot_stages (client_id, status, planned_finish_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_quotes_client_number_revision_unique ON portal_price_quotes (client_id, quote_number, revision)",
  "CREATE INDEX IF NOT EXISTS portal_quotes_request_revision_idx ON portal_price_quotes (request_id, revision)",
  "CREATE INDEX IF NOT EXISTS portal_quotes_client_status_idx ON portal_price_quotes (client_id, status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_invoices_client_number_unique ON portal_invoices (client_id, invoice_number)",
  "CREATE INDEX IF NOT EXISTS portal_invoices_client_status_due_idx ON portal_invoices (client_id, status, due_at)",
  "CREATE INDEX IF NOT EXISTS portal_invoices_request_idx ON portal_invoices (request_id)",
  "CREATE INDEX IF NOT EXISTS portal_documents_client_type_updated_idx ON portal_documents (client_id, document_type, updated_at)",
  "CREATE INDEX IF NOT EXISTS portal_documents_lot_idx ON portal_documents (lot_id)",
  "CREATE INDEX IF NOT EXISTS portal_documents_invoice_idx ON portal_documents (invoice_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS portal_document_versions_document_number_unique ON portal_document_versions (document_id, version_number)",
  "CREATE INDEX IF NOT EXISTS portal_document_versions_client_document_idx ON portal_document_versions (client_id, document_id)",
  "CREATE INDEX IF NOT EXISTS portal_quality_tests_client_lot_tested_idx ON portal_quality_tests (client_id, lot_id, tested_at)",
  "CREATE INDEX IF NOT EXISTS portal_quality_tests_result_idx ON portal_quality_tests (test_result)",
  "CREATE INDEX IF NOT EXISTS portal_activity_client_created_idx ON portal_activity_events (client_id, created_at)",
  "CREATE INDEX IF NOT EXISTS portal_activity_lot_created_idx ON portal_activity_events (lot_id, created_at)",
  "CREATE INDEX IF NOT EXISTS portal_notifications_user_read_created_idx ON portal_notifications (user_id, read_at, created_at)",
  "CREATE INDEX IF NOT EXISTS portal_notifications_client_created_idx ON portal_notifications (client_id, created_at)",
] as const;

async function ensurePortalSchema(db: D1Database) {
  await db.batch(TABLE_DDL.map((sql) => db.prepare(sql)));
  await db.batch(INDEX_DDL.map((sql) => db.prepare(sql)));
}

async function insertRows(db: D1Database, sql: string, rows: SeedRow[]) {
  if (!rows.length) return;
  await db.batch(rows.map((row) => db.prepare(sql).bind(...row)));
}

const stageNames = [
  "Заявку отримано",
  "Обсяг і тариф погоджено",
  "Вікно термінала заброньовано",
  "Транспорт прибув",
  "Зважування та лабораторія",
  "Зерно прийнято",
  "Зберігання",
  "Підготовка до завантаження",
  "Завантаження на судно",
  "Документи оформлено",
  "Партію завершено",
] as const;

type StageState = {
  status: string;
  progress: number;
  plannedStart: string | null;
  plannedFinish: string | null;
  forecastFinish?: string | null;
  actualStart?: string | null;
  actualFinish?: string | null;
  clientComment?: string | null;
};

function createStageRows(clientId: string, lotId: string, states: StageState[]): SeedRow[] {
  return states.map((state, index) => [
    `${lotId}-stage-${String(index + 1).padStart(2, "0")}`,
    clientId,
    lotId,
    `grain-flow-${String(index + 1).padStart(2, "0")}`,
    index + 1,
    stageNames[index],
    state.status,
    state.progress,
    state.plannedStart,
    state.plannedFinish,
    state.forecastFinish ?? state.plannedFinish,
    state.actualStart ?? null,
    state.actualFinish ?? null,
    "user-demo-manager",
    null,
    state.clientComment ?? null,
    null,
    1,
    "2026-08-01T06:00:00.000Z",
    "2026-08-20T07:42:00.000Z",
  ]);
}

async function seedPortalDemo(db: D1Database) {
  await insertRows(db, `INSERT OR IGNORE INTO portal_users (
    id, auth_issuer, auth_subject, full_name, email, phone, user_type, locale,
    status, last_login_at, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["user-demo-manager", "demo", "novex-manager", "Марія Бондар", "manager@novexterminal.example", "+380 96 259 6485", "staff", "uk", "active", "2026-08-20T07:30:00.000Z", "2026-07-01T08:00:00.000Z", "2026-08-20T07:30:00.000Z"],
    ["user-demo-agrotrade", "demo", "agrotrade-client", "Олександр Коваленко", "client@agrotrade.example", "+380 67 000 01 42", "client", "uk", "active", "2026-08-20T07:38:00.000Z", "2026-07-03T09:00:00.000Z", "2026-08-20T07:38:00.000Z"],
    ["user-demo-southgrain", "demo", "southgrain-client", "Ірина Мельник", "office@southgrain.example", "+380 67 000 03 16", "client", "uk", "active", "2026-08-19T13:20:00.000Z", "2026-07-05T09:00:00.000Z", "2026-08-19T13:20:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_clients (
    id, legal_name, display_name, edrpou, vat_number, billing_email, phone,
    legal_address, status, account_manager_user_id, created_at, updated_at, archived_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["client-demo-agrotrade", "ТОВ «AgroTrade»", "AgroTrade", "00000001", "UA-DEMO-0001", "billing@agrotrade.example", "+380 67 000 01 42", "м. Одеса, Україна (демонстраційні дані)", "active", "user-demo-manager", "2026-07-03T09:00:00.000Z", "2026-08-20T07:42:00.000Z", null],
    ["client-demo-southgrain", "ТОВ «Південне Зерно»", "Південне Зерно", "00000002", "UA-DEMO-0002", "billing@southgrain.example", "+380 67 000 03 16", "м. Миколаїв, Україна (демонстраційні дані)", "active", "user-demo-manager", "2026-07-05T09:00:00.000Z", "2026-08-19T13:20:00.000Z", null],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_memberships (
    client_id, user_id, role, status, invited_by_user_id, invited_at, accepted_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?)`, [
    ["client-demo-agrotrade", "user-demo-agrotrade", "client_admin", "active", "user-demo-manager", "2026-07-03T09:00:00.000Z", "2026-07-03T09:30:00.000Z"],
    ["client-demo-southgrain", "user-demo-southgrain", "client_admin", "active", "user-demo-manager", "2026-07-05T09:00:00.000Z", "2026-07-05T09:20:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_contracts (
    id, client_id, contract_number, title, currency, payment_terms_days,
    credit_limit_minor, signed_at, valid_from, valid_to, status, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["contract-demo-248", "client-demo-agrotrade", "NT-248/26", "Перевалка та зберігання зерна", "USD", 7, 10000000, "2026-07-28T10:00:00.000Z", "2026-08-01", "2027-07-31", "active", "2026-07-25T10:00:00.000Z", "2026-07-28T10:00:00.000Z"],
    ["contract-demo-311", "client-demo-southgrain", "NT-311/26", "Термінальна обробка зернових вантажів", "USD", 10, 8000000, "2026-07-30T12:00:00.000Z", "2026-08-01", "2027-07-31", "active", "2026-07-27T12:00:00.000Z", "2026-07-30T12:00:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_service_requests (
    id, client_id, contract_id, request_number, created_by_user_id, service_type,
    cargo_type, planned_weight_kg, origin, destination, transport_type,
    desired_start_at, desired_finish_at, client_notes, internal_notes, status,
    submitted_at, approved_at, version, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["request-demo-0048", "client-demo-agrotrade", "contract-demo-248", "SR-2026-0048", "user-demo-agrotrade", "transshipment", "wheat", 5000000, "Одеська область, Україна", "Порт Чорноморськ", "truck", "2026-08-10T06:00:00.000Z", "2026-08-25T18:00:00.000Z", "Пшениця 3 класу, експортна партія", null, "in_progress", "2026-08-01T06:15:00.000Z", "2026-08-02T08:00:00.000Z", 1, "2026-08-01T06:15:00.000Z", "2026-08-20T07:42:00.000Z"],
    ["request-demo-0041", "client-demo-agrotrade", "contract-demo-248", "SR-2026-0041", "user-demo-agrotrade", "ship_loading", "corn", 3200000, "Миколаївська область, Україна", "Порт Чорноморськ", "rail", "2026-08-11T06:00:00.000Z", "2026-08-21T18:00:00.000Z", "Кукурудза експортної якості", null, "in_progress", "2026-08-04T08:30:00.000Z", "2026-08-05T09:10:00.000Z", 1, "2026-08-04T08:30:00.000Z", "2026-08-20T06:18:00.000Z"],
    ["request-demo-0036", "client-demo-southgrain", "contract-demo-311", "SR-2026-0036", "user-demo-southgrain", "transshipment", "barley", 4250000, "Кіровоградська область, Україна", "Порт Чорноморськ", "truck", "2026-08-02T06:00:00.000Z", "2026-08-15T18:00:00.000Z", "Ячмінь фуражний", null, "completed", "2026-07-29T10:00:00.000Z", "2026-07-30T08:45:00.000Z", 1, "2026-07-29T10:00:00.000Z", "2026-08-15T11:40:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_cargo_lots (
    id, client_id, request_id, lot_number, crop_type, crop_grade, harvest_year,
    country_of_origin, planned_weight_kg, received_weight_kg, shipped_weight_kg,
    warehouse_location, vessel_name, planned_start_at, planned_finish_at,
    forecast_finish_at, status, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["lot-demo-0048", "client-demo-agrotrade", "request-demo-0048", "NT-2026-0048", "Пшениця", "3 клас", 2026, "Україна", 5000000, 4862000, 0, "Силос A-12", "MV Blue Horizon", "2026-08-10T06:00:00.000Z", "2026-08-25T18:00:00.000Z", "2026-08-25T18:00:00.000Z", "stored", "2026-08-01T06:15:00.000Z", "2026-08-20T07:42:00.000Z"],
    ["lot-demo-0041", "client-demo-agrotrade", "request-demo-0041", "NT-2026-0041", "Кукурудза", "експортна", 2026, "Україна", 3200000, 3200000, 2816000, "Силос B-04", "MV Danube Star", "2026-08-11T06:00:00.000Z", "2026-08-21T18:00:00.000Z", "2026-08-21T18:00:00.000Z", "loading", "2026-08-04T08:30:00.000Z", "2026-08-20T06:18:00.000Z"],
    ["lot-demo-0036", "client-demo-southgrain", "request-demo-0036", "NT-2026-0036", "Ячмінь", "фуражний", 2026, "Україна", 4250000, 4250000, 4250000, "Силос C-08", "MV Odessa Bay", "2026-08-02T06:00:00.000Z", "2026-08-15T18:00:00.000Z", "2026-08-15T12:00:00.000Z", "completed", "2026-07-29T10:00:00.000Z", "2026-08-15T11:40:00.000Z"],
  ]);

  const lot0048Stages = createStageRows("client-demo-agrotrade", "lot-demo-0048", [
    { status: "completed", progress: 100, plannedStart: "2026-08-01T06:00:00.000Z", plannedFinish: "2026-08-01T12:00:00.000Z", actualStart: "2026-08-01T06:15:00.000Z", actualFinish: "2026-08-01T06:20:00.000Z" },
    { status: "completed", progress: 100, plannedStart: "2026-08-01T12:00:00.000Z", plannedFinish: "2026-08-03T12:00:00.000Z", actualStart: "2026-08-01T12:10:00.000Z", actualFinish: "2026-08-02T08:00:00.000Z" },
    { status: "completed", progress: 100, plannedStart: "2026-08-03T12:00:00.000Z", plannedFinish: "2026-08-09T12:00:00.000Z", actualStart: "2026-08-03T12:00:00.000Z", actualFinish: "2026-08-09T09:00:00.000Z" },
    { status: "completed", progress: 100, plannedStart: "2026-08-10T06:00:00.000Z", plannedFinish: "2026-08-14T18:00:00.000Z", actualStart: "2026-08-11T05:40:00.000Z", actualFinish: "2026-08-13T17:45:00.000Z" },
    { status: "completed", progress: 100, plannedStart: "2026-08-11T06:00:00.000Z", plannedFinish: "2026-08-14T18:00:00.000Z", actualStart: "2026-08-11T06:15:00.000Z", actualFinish: "2026-08-13T18:10:00.000Z" },
    { status: "completed", progress: 100, plannedStart: "2026-08-11T06:00:00.000Z", plannedFinish: "2026-08-14T18:00:00.000Z", actualStart: "2026-08-11T06:30:00.000Z", actualFinish: "2026-08-14T09:20:00.000Z" },
    { status: "in_progress", progress: 62, plannedStart: "2026-08-14T09:20:00.000Z", plannedFinish: "2026-08-22T18:00:00.000Z", actualStart: "2026-08-14T09:20:00.000Z", clientComment: "Показники якості та температури відповідають плану." },
    { status: "scheduled", progress: 0, plannedStart: "2026-08-22T06:00:00.000Z", plannedFinish: "2026-08-22T18:00:00.000Z" },
    { status: "scheduled", progress: 0, plannedStart: "2026-08-23T05:00:00.000Z", plannedFinish: "2026-08-24T18:00:00.000Z" },
    { status: "not_started", progress: 0, plannedStart: "2026-08-24T12:00:00.000Z", plannedFinish: "2026-08-25T12:00:00.000Z" },
    { status: "not_started", progress: 0, plannedStart: "2026-08-25T12:00:00.000Z", plannedFinish: "2026-08-25T18:00:00.000Z" },
  ]);

  const lot0041Stages = createStageRows("client-demo-agrotrade", "lot-demo-0041", stageNames.map((_, index) => {
    const completed = index < 8;
    const active = index === 8;
    return {
      status: completed ? "completed" : active ? "in_progress" : "scheduled",
      progress: completed ? 100 : active ? 88 : 0,
      plannedStart: `2026-08-${String(11 + Math.min(index, 9)).padStart(2, "0")}T06:00:00.000Z`,
      plannedFinish: `2026-08-${String(11 + Math.min(index, 9)).padStart(2, "0")}T18:00:00.000Z`,
      actualStart: completed || active ? `2026-08-${String(11 + Math.min(index, 9)).padStart(2, "0")}T06:10:00.000Z` : null,
      actualFinish: completed ? `2026-08-${String(11 + Math.min(index, 9)).padStart(2, "0")}T17:20:00.000Z` : null,
      clientComment: active ? "Завантаження судна триває за графіком." : null,
    };
  }));

  const lot0036Stages = createStageRows("client-demo-southgrain", "lot-demo-0036", stageNames.map((_, index) => ({
    status: "completed",
    progress: 100,
    plannedStart: `2026-08-${String(2 + Math.min(index, 13)).padStart(2, "0")}T06:00:00.000Z`,
    plannedFinish: `2026-08-${String(2 + Math.min(index, 13)).padStart(2, "0")}T18:00:00.000Z`,
    actualStart: `2026-08-${String(2 + Math.min(index, 13)).padStart(2, "0")}T06:05:00.000Z`,
    actualFinish: `2026-08-${String(2 + Math.min(index, 13)).padStart(2, "0")}T16:30:00.000Z`,
  })));

  await insertRows(db, `INSERT OR IGNORE INTO portal_lot_stages (
    id, client_id, lot_id, template_id, sequence, name, status, progress_percent,
    planned_start_at, planned_finish_at, forecast_finish_at, actual_start_at,
    actual_finish_at, responsible_user_id, delay_reason, client_comment,
    internal_comment, version, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ...lot0048Stages,
    ...lot0041Stages,
    ...lot0036Stages,
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_price_quotes (
    id, client_id, request_id, contract_id, quote_number, revision, currency,
    subtotal_minor, discount_minor, vat_minor, total_minor, valid_until, status,
    issued_at, accepted_at, accepted_by_user_id, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["quote-demo-0048-r1", "client-demo-agrotrade", "request-demo-0048", "contract-demo-248", "QT-2026-0048", 1, "USD", 4318112, 0, 0, 4318112, "2026-08-10T18:00:00.000Z", "accepted", "2026-08-02T08:30:00.000Z", "2026-08-02T09:05:00.000Z", "user-demo-agrotrade", "2026-08-02T08:30:00.000Z", "2026-08-02T09:05:00.000Z"],
    ["quote-demo-0041-r1", "client-demo-agrotrade", "request-demo-0041", "contract-demo-248", "QT-2026-0041", 1, "USD", 2576000, 0, 0, 2576000, "2026-08-12T18:00:00.000Z", "accepted", "2026-08-05T09:30:00.000Z", "2026-08-05T10:00:00.000Z", "user-demo-agrotrade", "2026-08-05T09:30:00.000Z", "2026-08-05T10:00:00.000Z"],
    ["quote-demo-0036-r1", "client-demo-southgrain", "request-demo-0036", "contract-demo-311", "QT-2026-0036", 1, "USD", 3125000, 0, 0, 3125000, "2026-08-06T18:00:00.000Z", "accepted", "2026-07-30T09:00:00.000Z", "2026-07-30T09:45:00.000Z", "user-demo-southgrain", "2026-07-30T09:00:00.000Z", "2026-07-30T09:45:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_invoices (
    id, client_id, contract_id, request_id, invoice_number, currency,
    subtotal_minor, vat_minor, total_minor, paid_minor, balance_minor,
    issued_at, due_at, status, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["invoice-demo-1097", "client-demo-agrotrade", "contract-demo-248", "request-demo-0048", "INV-1097", "USD", 4318112, 0, 4318112, 2000000, 2318112, "2026-08-20T07:00:00.000Z", "2026-08-26T18:00:00.000Z", "partially_paid", "2026-08-20T07:00:00.000Z", "2026-08-20T07:00:00.000Z"],
    ["invoice-demo-1089", "client-demo-agrotrade", "contract-demo-248", "request-demo-0041", "INV-1089", "USD", 2576000, 0, 2576000, 2576000, 0, "2026-08-18T07:00:00.000Z", "2026-08-25T18:00:00.000Z", "paid", "2026-08-18T07:00:00.000Z", "2026-08-19T11:00:00.000Z"],
    ["invoice-demo-1064", "client-demo-southgrain", "contract-demo-311", "request-demo-0036", "INV-1064", "USD", 3125000, 0, 3125000, 3125000, 0, "2026-08-15T12:00:00.000Z", "2026-08-25T18:00:00.000Z", "paid", "2026-08-15T12:00:00.000Z", "2026-08-16T08:00:00.000Z"],
  ]);

  const documentRows: SeedRow[] = [
    ["document-demo-0048-contract", "client-demo-agrotrade", "contract-demo-248", "request-demo-0048", "lot-demo-0048", null, "contract", "Договір на перевалку № NT-248/26", "client", "signed", "2026-08-01", "2027-07-31", "user-demo-manager", "2026-07-28T10:00:00.000Z", "2026-07-28T10:00:00.000Z"],
    ["document-demo-0048-quality", "client-demo-agrotrade", "contract-demo-248", "request-demo-0048", "lot-demo-0048", null, "quality_report", "Сертифікат якості QC-0048-3", "client", "ready", "2026-08-13", null, "user-demo-manager", "2026-08-13T18:20:00.000Z", "2026-08-13T18:20:00.000Z"],
    ["document-demo-0048-invoice", "client-demo-agrotrade", "contract-demo-248", "request-demo-0048", "lot-demo-0048", "invoice-demo-1097", "invoice", "Рахунок INV-1097", "client", "issued", "2026-08-20", "2026-08-26", "user-demo-manager", "2026-08-20T07:00:00.000Z", "2026-08-20T07:00:00.000Z"],
    ["document-demo-0048-act", "client-demo-agrotrade", "contract-demo-248", "request-demo-0048", "lot-demo-0048", null, "act", "Акт приймання зерна ACT-0048", "client", "ready", "2026-08-14", null, "user-demo-manager", "2026-08-14T10:00:00.000Z", "2026-08-14T10:00:00.000Z"],
    ["document-demo-0041-quality", "client-demo-agrotrade", "contract-demo-248", "request-demo-0041", "lot-demo-0041", null, "quality_report", "Сертифікат якості QC-0041-2", "client", "ready", "2026-08-16", null, "user-demo-manager", "2026-08-16T13:00:00.000Z", "2026-08-16T13:00:00.000Z"],
    ["document-demo-0041-bol", "client-demo-agrotrade", "contract-demo-248", "request-demo-0041", "lot-demo-0041", null, "bill_of_lading", "Коносамент BL-0041", "client", "draft", "2026-08-20", null, "user-demo-manager", "2026-08-20T06:00:00.000Z", "2026-08-20T06:00:00.000Z"],
    ["document-demo-0036-quality", "client-demo-southgrain", "contract-demo-311", "request-demo-0036", "lot-demo-0036", null, "quality_report", "Сертифікат якості QC-0036-1", "client", "ready", "2026-08-08", null, "user-demo-manager", "2026-08-08T13:00:00.000Z", "2026-08-08T13:00:00.000Z"],
    ["document-demo-0036-act", "client-demo-southgrain", "contract-demo-311", "request-demo-0036", "lot-demo-0036", null, "act", "Фінальний акт ACT-0036", "client", "signed", "2026-08-15", null, "user-demo-manager", "2026-08-15T12:30:00.000Z", "2026-08-15T12:30:00.000Z"],
  ];
  await insertRows(db, `INSERT OR IGNORE INTO portal_documents (
    id, client_id, contract_id, request_id, lot_id, invoice_id, document_type,
    title, visibility, status, valid_from, valid_until, created_by_user_id,
    created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, documentRows);

  const documentVersions: SeedRow[] = [
    ["version-demo-0048-contract", "client-demo-agrotrade", "document-demo-0048-contract", 1, "NT-248-26-contract.pdf", "application/pdf", 1843200, null, null, "clean", "user-demo-manager", "2026-07-28T10:00:00.000Z"],
    ["version-demo-0048-quality", "client-demo-agrotrade", "document-demo-0048-quality", 1, "QC-0048-3.pdf", "application/pdf", 880640, null, null, "clean", "user-demo-manager", "2026-08-13T18:20:00.000Z"],
    ["version-demo-0048-invoice", "client-demo-agrotrade", "document-demo-0048-invoice", 1, "INV-1097.pdf", "application/pdf", 430080, null, null, "clean", "user-demo-manager", "2026-08-20T07:00:00.000Z"],
    ["version-demo-0048-act", "client-demo-agrotrade", "document-demo-0048-act", 1, "ACT-0048.pdf", "application/pdf", 1126400, null, null, "clean", "user-demo-manager", "2026-08-14T10:00:00.000Z"],
    ["version-demo-0041-quality", "client-demo-agrotrade", "document-demo-0041-quality", 1, "QC-0041-2.pdf", "application/pdf", 829440, null, null, "clean", "user-demo-manager", "2026-08-16T13:00:00.000Z"],
    ["version-demo-0041-bol", "client-demo-agrotrade", "document-demo-0041-bol", 1, "BL-0041-draft.pdf", "application/pdf", 532480, null, null, "clean", "user-demo-manager", "2026-08-20T06:00:00.000Z"],
    ["version-demo-0036-quality", "client-demo-southgrain", "document-demo-0036-quality", 1, "QC-0036-1.pdf", "application/pdf", 798720, null, null, "clean", "user-demo-manager", "2026-08-08T13:00:00.000Z"],
    ["version-demo-0036-act", "client-demo-southgrain", "document-demo-0036-act", 1, "ACT-0036.pdf", "application/pdf", 1048576, null, null, "clean", "user-demo-manager", "2026-08-15T12:30:00.000Z"],
  ];
  await insertRows(db, `INSERT OR IGNORE INTO portal_document_versions (
    id, client_id, document_id, version_number, file_name, mime_type, size_bytes,
    r2_key, checksum_sha256, scan_status, uploaded_by_user_id, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, documentVersions);

  await insertRows(db, `INSERT OR IGNORE INTO portal_quality_tests (
    id, client_id, lot_id, sampled_at, tested_at, moisture_bps, impurity_bps,
    protein_bps, test_result, laboratory_name, certificate_document_id,
    client_comment, internal_comment, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["quality-demo-0048", "client-demo-agrotrade", "lot-demo-0048", "2026-08-13T16:30:00.000Z", "2026-08-13T18:10:00.000Z", 1240, 160, 1210, "passed", "Лабораторія Novex Terminal", "document-demo-0048-quality", "Показники відповідають контрактним вимогам.", null, "2026-08-13T18:10:00.000Z", "2026-08-13T18:10:00.000Z"],
    ["quality-demo-0041", "client-demo-agrotrade", "lot-demo-0041", "2026-08-16T10:00:00.000Z", "2026-08-16T12:45:00.000Z", 1330, 180, 920, "passed", "Лабораторія Novex Terminal", "document-demo-0041-quality", "Кукурудза допущена до завантаження.", null, "2026-08-16T12:45:00.000Z", "2026-08-16T12:45:00.000Z"],
    ["quality-demo-0036", "client-demo-southgrain", "lot-demo-0036", "2026-08-08T10:00:00.000Z", "2026-08-08T12:30:00.000Z", 1180, 140, 1080, "passed", "Лабораторія Novex Terminal", "document-demo-0036-quality", "Партія відповідає погодженій специфікації.", null, "2026-08-08T12:30:00.000Z", "2026-08-08T12:30:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_activity_events (
    id, client_id, event_type, actor_user_id, request_id, lot_id, contract_id,
    invoice_id, message, metadata_json, visible_to_client, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["event-demo-0048-received", "client-demo-agrotrade", "lot_received", "user-demo-manager", "request-demo-0048", "lot-demo-0048", "contract-demo-248", null, "Прийнято 4 862 т пшениці та розміщено у силосі A-12.", "{\"receivedWeightKg\":4862000}", 1, "2026-08-14T09:20:00.000Z"],
    ["event-demo-0048-quality", "client-demo-agrotrade", "quality_passed", "user-demo-manager", "request-demo-0048", "lot-demo-0048", "contract-demo-248", null, "Лабораторний контроль завершено: показники відповідають нормі.", "{\"testResult\":\"passed\"}", 1, "2026-08-13T18:10:00.000Z"],
    ["event-demo-0048-invoice", "client-demo-agrotrade", "invoice_issued", "user-demo-manager", "request-demo-0048", "lot-demo-0048", "contract-demo-248", "invoice-demo-1097", "Сформовано рахунок INV-1097 на суму 43 181,12 USD.", "{\"totalMinor\":4318112,\"currency\":\"USD\"}", 1, "2026-08-20T07:00:00.000Z"],
    ["event-demo-0048-document", "client-demo-agrotrade", "document_uploaded", "user-demo-manager", "request-demo-0048", "lot-demo-0048", "contract-demo-248", null, "Сертифікат якості доступний у розділі документів.", "{\"documentId\":\"document-demo-0048-quality\"}", 1, "2026-08-20T06:40:00.000Z"],
    ["event-demo-0041-loading", "client-demo-agrotrade", "stage_started", "user-demo-manager", "request-demo-0041", "lot-demo-0041", "contract-demo-248", null, "Розпочато завантаження кукурудзи на судно MV Danube Star.", "{\"progressPercent\":88}", 1, "2026-08-20T06:18:00.000Z"],
    ["event-demo-0041-vessel", "client-demo-agrotrade", "vessel_arrived", "user-demo-manager", "request-demo-0041", "lot-demo-0041", "contract-demo-248", null, "Судно MV Danube Star пришвартовано біля причалу №3.", "{}", 1, "2026-08-20T05:30:00.000Z"],
    ["event-demo-0036-completed", "client-demo-southgrain", "lot_completed", "user-demo-manager", "request-demo-0036", "lot-demo-0036", "contract-demo-311", "invoice-demo-1064", "Партію NT-2026-0036 завершено та повністю оплачено.", "{\"shippedWeightKg\":4250000}", 1, "2026-08-15T11:40:00.000Z"],
  ]);

  await insertRows(db, `INSERT OR IGNORE INTO portal_notifications (
    id, client_id, user_id, event_id, title, body, action_url, read_at, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    ["notification-demo-0048-invoice", "client-demo-agrotrade", "user-demo-agrotrade", "event-demo-0048-invoice", "Сформовано рахунок INV-1097", "До сплати залишилось 23 181,12 USD до 26 серпня.", "/portal-demo/finance", null, "2026-08-20T07:00:00.000Z"],
    ["notification-demo-0048-document", "client-demo-agrotrade", "user-demo-agrotrade", "event-demo-0048-document", "Сертифікат якості готовий", "Документ для партії NT-2026-0048 доступний для перегляду.", "/portal-demo/documents", null, "2026-08-20T06:40:00.000Z"],
    ["notification-demo-0041-loading", "client-demo-agrotrade", "user-demo-agrotrade", "event-demo-0041-loading", "Завантаження триває", "Партію NT-2026-0041 завантажено на 88%.", "/portal-demo/lots/NT-2026-0041", "2026-08-20T06:25:00.000Z", "2026-08-20T06:18:00.000Z"],
    ["notification-demo-0036-completed", "client-demo-southgrain", "user-demo-southgrain", "event-demo-0036-completed", "Партію завершено", "Партію NT-2026-0036 відвантажено, документи оформлено.", "/portal-demo/lots/NT-2026-0036", null, "2026-08-15T11:40:00.000Z"],
  ]);
}

type StatsRow = {
  clients: number;
  total_lots: number;
  active_lots: number;
  planned_weight_kg: number;
  received_weight_kg: number;
  shipped_weight_kg: number;
  quote_total_minor: number;
  invoice_total_minor: number;
  paid_minor: number;
  outstanding_minor: number;
  overdue_invoices: number;
  documents: number;
  unread_notifications: number;
};

type ClientRow = {
  id: string;
  legal_name: string;
  display_name: string;
  edrpou: string | null;
  billing_email: string;
  phone: string;
  legal_address: string;
  status: string;
  manager_name: string | null;
  active_lots: number;
  total_lots: number;
  outstanding_minor: number;
};

type LotRow = {
  id: string;
  client_id: string;
  client_name: string;
  request_id: string;
  request_number: string;
  lot_number: string;
  crop_type: string;
  crop_grade: string | null;
  harvest_year: number;
  country_of_origin: string;
  planned_weight_kg: number;
  received_weight_kg: number;
  shipped_weight_kg: number;
  warehouse_location: string | null;
  vessel_name: string | null;
  planned_start_at: string;
  planned_finish_at: string;
  forecast_finish_at: string | null;
  status: string;
  updated_at: string;
  current_stage: string;
  stage_progress: number;
  quote_total_minor: number;
  invoice_balance_minor: number;
  documents_count: number;
  currency: string;
};

type StageRow = {
  id: string;
  lot_id: string;
  sequence: number;
  name: string;
  status: string;
  progress_percent: number;
  planned_start_at: string | null;
  planned_finish_at: string | null;
  forecast_finish_at: string | null;
  actual_start_at: string | null;
  actual_finish_at: string | null;
  delay_reason: string | null;
  client_comment: string | null;
  updated_at: string;
};

type DocumentRow = {
  id: string;
  client_id: string;
  client_name: string;
  lot_id: string | null;
  lot_number: string | null;
  document_type: string;
  title: string;
  status: string;
  valid_from: string | null;
  valid_until: string | null;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  version_number: number | null;
  created_at: string;
  updated_at: string;
};

type ActivityRow = {
  id: string;
  client_id: string;
  client_name: string;
  event_type: string;
  lot_id: string | null;
  lot_number: string | null;
  message: string;
  metadata_json: string;
  created_at: string;
};

type EntityCountRow = { name: string; record_count: number };

const schemaDefinitions = [
  { name: "portal_clients", label: "Клієнти", description: "Компанії, реквізити та відповідальний менеджер.", fields: ["id", "legal_name", "display_name", "edrpou", "billing_email", "status"] },
  { name: "portal_users", label: "Користувачі", description: "Клієнти й співробітники без зберігання паролів у D1.", fields: ["id", "auth_issuer", "auth_subject", "email", "user_type", "status"] },
  { name: "portal_memberships", label: "Ролі", description: "Доступ користувача до конкретної компанії.", fields: ["client_id", "user_id", "role", "status"] },
  { name: "portal_contracts", label: "Договори", description: "Умови співпраці, валюта та кредитний ліміт.", fields: ["client_id", "contract_number", "currency", "valid_from", "valid_to", "status"] },
  { name: "portal_service_requests", label: "Заявки", description: "Замовлення на перевалку, зберігання й логістику.", fields: ["client_id", "request_number", "service_type", "planned_weight_kg", "status"] },
  { name: "portal_cargo_lots", label: "Партії", description: "Плановий, прийнятий і відвантажений обсяг зерна.", fields: ["client_id", "lot_number", "crop_type", "planned_weight_kg", "received_weight_kg", "status"] },
  { name: "portal_lot_stages", label: "Етапи", description: "План, факт, прогноз і прогрес кожної партії.", fields: ["client_id", "lot_id", "sequence", "status", "progress_percent", "planned_finish_at"] },
  { name: "portal_quality_tests", label: "Якість", description: "Лабораторні показники у базисних пунктах.", fields: ["client_id", "lot_id", "moisture_bps", "impurity_bps", "protein_bps", "test_result"] },
  { name: "portal_price_quotes", label: "Пропозиції", description: "Версійні комерційні пропозиції у мінімальних одиницях валюти.", fields: ["client_id", "request_id", "revision", "currency", "total_minor", "status"] },
  { name: "portal_invoices", label: "Рахунки", description: "Нараховано, сплачено та залишок до сплати.", fields: ["client_id", "invoice_number", "total_minor", "paid_minor", "balance_minor", "status"] },
  { name: "portal_documents", label: "Документи", description: "Логічні документи, пов’язані з партіями та рахунками.", fields: ["client_id", "lot_id", "document_type", "title", "visibility", "status"] },
  { name: "portal_document_versions", label: "Версії файлів", description: "Метадані файлів; закритий R2-ключ не повертається клієнту.", fields: ["client_id", "document_id", "version_number", "mime_type", "size_bytes", "scan_status"] },
  { name: "portal_activity_events", label: "Події", description: "Незмінна клієнтська хронологія операцій.", fields: ["client_id", "event_type", "lot_id", "message", "visible_to_client", "created_at"] },
  { name: "portal_notifications", label: "Сповіщення", description: "Персональні повідомлення користувачів кабінету.", fields: ["client_id", "user_id", "event_id", "read_at", "created_at"] },
] as const;

async function readPortalDemo(db: D1Database) {
  const [statsResult, clientsResult, lotsResult, stagesResult, documentsResult, activityResult] = await Promise.all([
    db.prepare(`SELECT
      (SELECT COUNT(*) FROM portal_clients) AS clients,
      (SELECT COUNT(*) FROM portal_cargo_lots) AS total_lots,
      (SELECT COUNT(*) FROM portal_cargo_lots WHERE status NOT IN ('completed', 'cancelled')) AS active_lots,
      COALESCE((SELECT SUM(planned_weight_kg) FROM portal_cargo_lots), 0) AS planned_weight_kg,
      COALESCE((SELECT SUM(received_weight_kg) FROM portal_cargo_lots), 0) AS received_weight_kg,
      COALESCE((SELECT SUM(shipped_weight_kg) FROM portal_cargo_lots), 0) AS shipped_weight_kg,
      COALESCE((SELECT SUM(total_minor) FROM portal_price_quotes WHERE status = 'accepted'), 0) AS quote_total_minor,
      COALESCE((SELECT SUM(total_minor) FROM portal_invoices WHERE status NOT IN ('cancelled', 'refunded')), 0) AS invoice_total_minor,
      COALESCE((SELECT SUM(paid_minor) FROM portal_invoices WHERE status NOT IN ('cancelled', 'refunded')), 0) AS paid_minor,
      COALESCE((SELECT SUM(balance_minor) FROM portal_invoices WHERE status NOT IN ('cancelled', 'refunded')), 0) AS outstanding_minor,
      (SELECT COUNT(*) FROM portal_invoices WHERE status = 'overdue') AS overdue_invoices,
      (SELECT COUNT(*) FROM portal_documents) AS documents,
      (SELECT COUNT(*) FROM portal_notifications WHERE read_at IS NULL) AS unread_notifications`).first<StatsRow>(),
    db.prepare(`SELECT
      c.id, c.legal_name, c.display_name, c.edrpou, c.billing_email, c.phone,
      c.legal_address, c.status, manager.full_name AS manager_name,
      (SELECT COUNT(*) FROM portal_cargo_lots l WHERE l.client_id = c.id AND l.status NOT IN ('completed', 'cancelled')) AS active_lots,
      (SELECT COUNT(*) FROM portal_cargo_lots l WHERE l.client_id = c.id) AS total_lots,
      COALESCE((SELECT SUM(i.balance_minor) FROM portal_invoices i WHERE i.client_id = c.id AND i.status NOT IN ('cancelled', 'refunded')), 0) AS outstanding_minor
    FROM portal_clients c
    LEFT JOIN portal_users manager ON manager.id = c.account_manager_user_id
    ORDER BY c.display_name`).all<ClientRow>(),
    db.prepare(`SELECT
      l.id, l.client_id, c.display_name AS client_name, l.request_id, r.request_number,
      l.lot_number, l.crop_type, l.crop_grade, l.harvest_year, l.country_of_origin,
      l.planned_weight_kg, l.received_weight_kg, l.shipped_weight_kg,
      l.warehouse_location, l.vessel_name, l.planned_start_at, l.planned_finish_at,
      l.forecast_finish_at, l.status, l.updated_at,
      COALESCE((SELECT s.name FROM portal_lot_stages s WHERE s.lot_id = l.id
        ORDER BY CASE
          WHEN s.status IN ('in_progress', 'delayed', 'blocked') THEN 0
          WHEN s.status = 'scheduled' THEN 1
          WHEN s.status = 'completed' THEN 2
          ELSE 3 END,
          CASE WHEN s.status = 'completed' THEN -s.sequence ELSE s.sequence END
        LIMIT 1), l.status) AS current_stage,
      COALESCE((SELECT s.progress_percent FROM portal_lot_stages s WHERE s.lot_id = l.id
        ORDER BY CASE
          WHEN s.status IN ('in_progress', 'delayed', 'blocked') THEN 0
          WHEN s.status = 'scheduled' THEN 1
          WHEN s.status = 'completed' THEN 2
          ELSE 3 END,
          CASE WHEN s.status = 'completed' THEN -s.sequence ELSE s.sequence END
        LIMIT 1), 0) AS stage_progress,
      COALESCE((SELECT q.total_minor FROM portal_price_quotes q WHERE q.request_id = l.request_id
        ORDER BY q.revision DESC LIMIT 1), 0) AS quote_total_minor,
      COALESCE((SELECT SUM(i.balance_minor) FROM portal_invoices i WHERE i.request_id = l.request_id
        AND i.status NOT IN ('cancelled', 'refunded')), 0) AS invoice_balance_minor,
      (SELECT COUNT(*) FROM portal_documents d WHERE d.lot_id = l.id) AS documents_count,
      COALESCE((SELECT q.currency FROM portal_price_quotes q WHERE q.request_id = l.request_id
        ORDER BY q.revision DESC LIMIT 1), 'USD') AS currency
    FROM portal_cargo_lots l
    JOIN portal_clients c ON c.id = l.client_id
    JOIN portal_service_requests r ON r.id = l.request_id
    ORDER BY CASE WHEN l.status IN ('completed', 'cancelled') THEN 1 ELSE 0 END, l.updated_at DESC`).all<LotRow>(),
    db.prepare(`SELECT id, lot_id, sequence, name, status, progress_percent,
      planned_start_at, planned_finish_at, forecast_finish_at, actual_start_at,
      actual_finish_at, delay_reason, client_comment, updated_at
    FROM portal_lot_stages
    ORDER BY lot_id, sequence`).all<StageRow>(),
    db.prepare(`SELECT
      d.id, d.client_id, c.display_name AS client_name, d.lot_id, l.lot_number,
      d.document_type, d.title, d.status, d.valid_from, d.valid_until,
      v.file_name, v.mime_type, v.size_bytes, v.version_number,
      d.created_at, d.updated_at
    FROM portal_documents d
    JOIN portal_clients c ON c.id = d.client_id
    LEFT JOIN portal_cargo_lots l ON l.id = d.lot_id
    LEFT JOIN portal_document_versions v ON v.document_id = d.id
      AND v.version_number = (SELECT MAX(v2.version_number) FROM portal_document_versions v2 WHERE v2.document_id = d.id)
    WHERE d.visibility = 'client'
    ORDER BY d.updated_at DESC, d.id`).all<DocumentRow>(),
    db.prepare(`SELECT
      e.id, e.client_id, c.display_name AS client_name, e.event_type,
      e.lot_id, l.lot_number, e.message, e.metadata_json, e.created_at
    FROM portal_activity_events e
    JOIN portal_clients c ON c.id = e.client_id
    LEFT JOIN portal_cargo_lots l ON l.id = e.lot_id
    WHERE e.visible_to_client = 1
    ORDER BY e.created_at DESC
    LIMIT 30`).all<ActivityRow>(),
  ]);

  const stats = statsResult ?? {
    clients: 0,
    total_lots: 0,
    active_lots: 0,
    planned_weight_kg: 0,
    received_weight_kg: 0,
    shipped_weight_kg: 0,
    quote_total_minor: 0,
    invoice_total_minor: 0,
    paid_minor: 0,
    outstanding_minor: 0,
    overdue_invoices: 0,
    documents: 0,
    unread_notifications: 0,
  };

  const stagesByLot: Record<string, Array<Record<string, unknown>>> = {};
  for (const row of (stagesResult.results ?? []) as StageRow[]) {
    (stagesByLot[row.lot_id] ??= []).push({
      id: row.id,
      sequence: row.sequence,
      name: row.name,
      status: row.status,
      progressPercent: row.progress_percent,
      plannedStartAt: row.planned_start_at,
      plannedFinishAt: row.planned_finish_at,
      forecastFinishAt: row.forecast_finish_at,
      actualStartAt: row.actual_start_at,
      actualFinishAt: row.actual_finish_at,
      delayReason: row.delay_reason,
      clientComment: row.client_comment,
      updatedAt: row.updated_at,
    });
  }

  // Query counts separately. Some D1/SQLite builds use a conservative compound
  // SELECT limit, so one long UNION ALL statement is less portable here.
  const entityCountRows: EntityCountRow[] = [];
  for (const definition of schemaDefinitions) {
    const row = await db.prepare(`SELECT COUNT(*) AS record_count FROM ${definition.name}`)
      .first<{ record_count: number }>();
    entityCountRows.push({ name: definition.name, record_count: Number(row?.record_count ?? 0) });
  }
  const entityCounts = new Map(entityCountRows.map((row) => [row.name, row.record_count]));

  return {
    source: "d1" as const,
    generatedAt: new Date().toISOString(),
    stats: {
      clients: stats.clients,
      totalLots: stats.total_lots,
      activeLots: stats.active_lots,
      plannedWeightKg: stats.planned_weight_kg,
      receivedWeightKg: stats.received_weight_kg,
      shippedWeightKg: stats.shipped_weight_kg,
      quoteTotalMinor: stats.quote_total_minor,
      invoiceTotalMinor: stats.invoice_total_minor,
      paidMinor: stats.paid_minor,
      outstandingMinor: stats.outstanding_minor,
      overdueInvoices: stats.overdue_invoices,
      documents: stats.documents,
      unreadNotifications: stats.unread_notifications,
      currency: "USD",
      demoMode: true,
    },
    clients: ((clientsResult.results ?? []) as ClientRow[]).map((row) => ({
      id: row.id,
      legalName: row.legal_name,
      displayName: row.display_name,
      edrpou: row.edrpou,
      billingEmail: row.billing_email,
      phone: row.phone,
      legalAddress: row.legal_address,
      status: row.status,
      managerName: row.manager_name,
      activeLots: row.active_lots,
      totalLots: row.total_lots,
      outstandingMinor: row.outstanding_minor,
      currency: "USD",
    })),
    lots: ((lotsResult.results ?? []) as LotRow[]).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      clientName: row.client_name,
      requestId: row.request_id,
      requestNumber: row.request_number,
      lotNumber: row.lot_number,
      cropType: row.crop_type,
      cropGrade: row.crop_grade,
      harvestYear: row.harvest_year,
      countryOfOrigin: row.country_of_origin,
      plannedWeightKg: row.planned_weight_kg,
      receivedWeightKg: row.received_weight_kg,
      shippedWeightKg: row.shipped_weight_kg,
      warehouseLocation: row.warehouse_location,
      vesselName: row.vessel_name,
      plannedStartAt: row.planned_start_at,
      plannedFinishAt: row.planned_finish_at,
      forecastFinishAt: row.forecast_finish_at,
      status: row.status,
      updatedAt: row.updated_at,
      currentStage: row.current_stage,
      stageProgress: row.stage_progress,
      quoteTotalMinor: row.quote_total_minor,
      invoiceBalanceMinor: row.invoice_balance_minor,
      documentsCount: row.documents_count,
      currency: row.currency,
    })),
    stagesByLot,
    documents: ((documentsResult.results ?? []) as DocumentRow[]).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      clientName: row.client_name,
      lotId: row.lot_id,
      lotNumber: row.lot_number,
      documentType: row.document_type,
      title: row.title,
      status: row.status,
      validFrom: row.valid_from,
      validUntil: row.valid_until,
      fileName: row.file_name,
      mimeType: row.mime_type,
      sizeBytes: row.size_bytes,
      versionNumber: row.version_number,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    activity: ((activityResult.results ?? []) as ActivityRow[]).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      clientName: row.client_name,
      eventType: row.event_type,
      lotId: row.lot_id,
      lotNumber: row.lot_number,
      message: row.message,
      metadata: (() => {
        try {
          return JSON.parse(row.metadata_json) as unknown;
        } catch {
          return {};
        }
      })(),
      createdAt: row.created_at,
    })),
    schemaEntities: schemaDefinitions.map((entity) => ({
      ...entity,
      recordCount: entityCounts.get(entity.name) ?? 0,
    })),
  };
}

export async function GET() {
  const db = runtime().DB;
  await ensurePortalSchema(db);
  await seedPortalDemo(db);
  const payload = await readPortalDemo(db);

  return Response.json(payload, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
