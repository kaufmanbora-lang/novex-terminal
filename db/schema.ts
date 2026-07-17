import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const siteContent = sqliteTable("site_content", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const sitePages = sqliteTable("site_pages", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  intro: text("intro").notNull(),
  body: text("body").notNull(),
  imageUrl: text("image_url").notNull(),
  gradientFrom: text("gradient_from").notNull(),
  gradientTo: text("gradient_to").notNull(),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("site_pages_slug_unique").on(table.slug),
  index("site_pages_published_updated_idx").on(table.published, table.updatedAt),
]);

export const portalUsers = sqliteTable("portal_users", {
  id: text("id").primaryKey(),
  authIssuer: text("auth_issuer").notNull(),
  authSubject: text("auth_subject").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  userType: text("user_type").notNull(),
  locale: text("locale").notNull().default("uk"),
  status: text("status").notNull(),
  lastLoginAt: text("last_login_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_users_auth_identity_unique").on(table.authIssuer, table.authSubject),
  uniqueIndex("portal_users_email_unique").on(table.email),
  index("portal_users_type_status_idx").on(table.userType, table.status),
]);

export const portalClients = sqliteTable("portal_clients", {
  id: text("id").primaryKey(),
  legalName: text("legal_name").notNull(),
  displayName: text("display_name").notNull(),
  edrpou: text("edrpou"),
  vatNumber: text("vat_number"),
  billingEmail: text("billing_email").notNull(),
  phone: text("phone").notNull(),
  legalAddress: text("legal_address").notNull(),
  status: text("status").notNull(),
  accountManagerUserId: text("account_manager_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  archivedAt: text("archived_at"),
}, (table) => [
  uniqueIndex("portal_clients_edrpou_unique").on(table.edrpou),
  index("portal_clients_status_idx").on(table.status),
  index("portal_clients_account_manager_idx").on(table.accountManagerUserId),
]);

export const portalMemberships = sqliteTable("portal_memberships", {
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => portalUsers.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  status: text("status").notNull(),
  invitedByUserId: text("invited_by_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  invitedAt: text("invited_at"),
  acceptedAt: text("accepted_at"),
}, (table) => [
  primaryKey({ columns: [table.clientId, table.userId] }),
  index("portal_memberships_user_status_idx").on(table.userId, table.status),
  index("portal_memberships_client_role_idx").on(table.clientId, table.role),
]);

export const portalContracts = sqliteTable("portal_contracts", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  contractNumber: text("contract_number").notNull(),
  title: text("title").notNull(),
  currency: text("currency").notNull(),
  paymentTermsDays: integer("payment_terms_days").notNull(),
  creditLimitMinor: integer("credit_limit_minor").notNull(),
  signedAt: text("signed_at"),
  validFrom: text("valid_from").notNull(),
  validTo: text("valid_to").notNull(),
  status: text("status").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_contracts_client_number_unique").on(table.clientId, table.contractNumber),
  index("portal_contracts_client_status_idx").on(table.clientId, table.status),
]);

export const portalServiceRequests = sqliteTable("portal_service_requests", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  contractId: text("contract_id").references(() => portalContracts.id, { onDelete: "set null" }),
  requestNumber: text("request_number").notNull(),
  createdByUserId: text("created_by_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  serviceType: text("service_type").notNull(),
  cargoType: text("cargo_type").notNull(),
  plannedWeightKg: integer("planned_weight_kg").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  transportType: text("transport_type").notNull(),
  desiredStartAt: text("desired_start_at").notNull(),
  desiredFinishAt: text("desired_finish_at").notNull(),
  clientNotes: text("client_notes"),
  internalNotes: text("internal_notes"),
  status: text("status").notNull(),
  submittedAt: text("submitted_at"),
  approvedAt: text("approved_at"),
  version: integer("version").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_requests_client_number_unique").on(table.clientId, table.requestNumber),
  index("portal_requests_client_status_created_idx").on(table.clientId, table.status, table.createdAt),
  index("portal_requests_contract_idx").on(table.contractId),
]);

export const portalCargoLots = sqliteTable("portal_cargo_lots", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  requestId: text("request_id").notNull().references(() => portalServiceRequests.id, { onDelete: "restrict" }),
  lotNumber: text("lot_number").notNull(),
  cropType: text("crop_type").notNull(),
  cropGrade: text("crop_grade"),
  harvestYear: integer("harvest_year").notNull(),
  countryOfOrigin: text("country_of_origin").notNull(),
  plannedWeightKg: integer("planned_weight_kg").notNull(),
  receivedWeightKg: integer("received_weight_kg").notNull().default(0),
  shippedWeightKg: integer("shipped_weight_kg").notNull().default(0),
  warehouseLocation: text("warehouse_location"),
  vesselName: text("vessel_name"),
  plannedStartAt: text("planned_start_at").notNull(),
  plannedFinishAt: text("planned_finish_at").notNull(),
  forecastFinishAt: text("forecast_finish_at"),
  status: text("status").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_lots_client_number_unique").on(table.clientId, table.lotNumber),
  index("portal_lots_client_status_updated_idx").on(table.clientId, table.status, table.updatedAt),
  index("portal_lots_request_idx").on(table.requestId),
]);

export const portalLotStages = sqliteTable("portal_lot_stages", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  lotId: text("lot_id").notNull().references(() => portalCargoLots.id, { onDelete: "cascade" }),
  templateId: text("template_id"),
  sequence: integer("sequence").notNull(),
  name: text("name").notNull(),
  status: text("status").notNull(),
  progressPercent: integer("progress_percent").notNull().default(0),
  plannedStartAt: text("planned_start_at"),
  plannedFinishAt: text("planned_finish_at"),
  forecastFinishAt: text("forecast_finish_at"),
  actualStartAt: text("actual_start_at"),
  actualFinishAt: text("actual_finish_at"),
  responsibleUserId: text("responsible_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  delayReason: text("delay_reason"),
  clientComment: text("client_comment"),
  internalComment: text("internal_comment"),
  version: integer("version").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_lot_stages_lot_sequence_unique").on(table.lotId, table.sequence),
  index("portal_lot_stages_lot_sequence_idx").on(table.lotId, table.sequence),
  index("portal_lot_stages_client_status_finish_idx").on(table.clientId, table.status, table.plannedFinishAt),
]);

export const portalPriceQuotes = sqliteTable("portal_price_quotes", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  requestId: text("request_id").notNull().references(() => portalServiceRequests.id, { onDelete: "restrict" }),
  contractId: text("contract_id").references(() => portalContracts.id, { onDelete: "set null" }),
  quoteNumber: text("quote_number").notNull(),
  revision: integer("revision").notNull(),
  currency: text("currency").notNull(),
  subtotalMinor: integer("subtotal_minor").notNull(),
  discountMinor: integer("discount_minor").notNull().default(0),
  vatMinor: integer("vat_minor").notNull().default(0),
  totalMinor: integer("total_minor").notNull(),
  validUntil: text("valid_until").notNull(),
  status: text("status").notNull(),
  issuedAt: text("issued_at"),
  acceptedAt: text("accepted_at"),
  acceptedByUserId: text("accepted_by_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_quotes_client_number_revision_unique").on(table.clientId, table.quoteNumber, table.revision),
  index("portal_quotes_request_revision_idx").on(table.requestId, table.revision),
  index("portal_quotes_client_status_idx").on(table.clientId, table.status),
]);

export const portalInvoices = sqliteTable("portal_invoices", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  contractId: text("contract_id").references(() => portalContracts.id, { onDelete: "set null" }),
  requestId: text("request_id").references(() => portalServiceRequests.id, { onDelete: "set null" }),
  invoiceNumber: text("invoice_number").notNull(),
  currency: text("currency").notNull(),
  subtotalMinor: integer("subtotal_minor").notNull(),
  vatMinor: integer("vat_minor").notNull().default(0),
  totalMinor: integer("total_minor").notNull(),
  paidMinor: integer("paid_minor").notNull().default(0),
  balanceMinor: integer("balance_minor").notNull(),
  issuedAt: text("issued_at"),
  dueAt: text("due_at"),
  status: text("status").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  uniqueIndex("portal_invoices_client_number_unique").on(table.clientId, table.invoiceNumber),
  index("portal_invoices_client_status_due_idx").on(table.clientId, table.status, table.dueAt),
  index("portal_invoices_request_idx").on(table.requestId),
]);

export const portalDocuments = sqliteTable("portal_documents", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  contractId: text("contract_id").references(() => portalContracts.id, { onDelete: "set null" }),
  requestId: text("request_id").references(() => portalServiceRequests.id, { onDelete: "set null" }),
  lotId: text("lot_id").references(() => portalCargoLots.id, { onDelete: "set null" }),
  invoiceId: text("invoice_id").references(() => portalInvoices.id, { onDelete: "set null" }),
  documentType: text("document_type").notNull(),
  title: text("title").notNull(),
  visibility: text("visibility").notNull(),
  status: text("status").notNull(),
  validFrom: text("valid_from"),
  validUntil: text("valid_until"),
  createdByUserId: text("created_by_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  index("portal_documents_client_type_updated_idx").on(table.clientId, table.documentType, table.updatedAt),
  index("portal_documents_lot_idx").on(table.lotId),
  index("portal_documents_invoice_idx").on(table.invoiceId),
]);

export const portalDocumentVersions = sqliteTable("portal_document_versions", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  documentId: text("document_id").notNull().references(() => portalDocuments.id, { onDelete: "cascade" }),
  versionNumber: integer("version_number").notNull(),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  r2Key: text("r2_key"),
  checksumSha256: text("checksum_sha256"),
  scanStatus: text("scan_status").notNull(),
  uploadedByUserId: text("uploaded_by_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull(),
}, (table) => [
  uniqueIndex("portal_document_versions_document_number_unique").on(table.documentId, table.versionNumber),
  index("portal_document_versions_client_document_idx").on(table.clientId, table.documentId),
]);

export const portalQualityTests = sqliteTable("portal_quality_tests", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  lotId: text("lot_id").notNull().references(() => portalCargoLots.id, { onDelete: "cascade" }),
  sampledAt: text("sampled_at").notNull(),
  testedAt: text("tested_at"),
  moistureBps: integer("moisture_bps"),
  impurityBps: integer("impurity_bps"),
  proteinBps: integer("protein_bps"),
  testResult: text("test_result").notNull(),
  laboratoryName: text("laboratory_name").notNull(),
  certificateDocumentId: text("certificate_document_id").references(() => portalDocuments.id, { onDelete: "set null" }),
  clientComment: text("client_comment"),
  internalComment: text("internal_comment"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  index("portal_quality_tests_client_lot_tested_idx").on(table.clientId, table.lotId, table.testedAt),
  index("portal_quality_tests_result_idx").on(table.testResult),
]);

export const portalActivityEvents = sqliteTable("portal_activity_events", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "restrict" }),
  eventType: text("event_type").notNull(),
  actorUserId: text("actor_user_id").references(() => portalUsers.id, { onDelete: "set null" }),
  requestId: text("request_id").references(() => portalServiceRequests.id, { onDelete: "set null" }),
  lotId: text("lot_id").references(() => portalCargoLots.id, { onDelete: "set null" }),
  contractId: text("contract_id").references(() => portalContracts.id, { onDelete: "set null" }),
  invoiceId: text("invoice_id").references(() => portalInvoices.id, { onDelete: "set null" }),
  message: text("message").notNull(),
  metadataJson: text("metadata_json").notNull().default("{}"),
  visibleToClient: integer("visible_to_client", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("portal_activity_client_created_idx").on(table.clientId, table.createdAt),
  index("portal_activity_lot_created_idx").on(table.lotId, table.createdAt),
]);

export const portalNotifications = sqliteTable("portal_notifications", {
  id: text("id").primaryKey(),
  clientId: text("client_id").notNull().references(() => portalClients.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => portalUsers.id, { onDelete: "cascade" }),
  eventId: text("event_id").references(() => portalActivityEvents.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  actionUrl: text("action_url"),
  readAt: text("read_at"),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("portal_notifications_user_read_created_idx").on(table.userId, table.readAt, table.createdAt),
  index("portal_notifications_client_created_idx").on(table.clientId, table.createdAt),
]);

export const quoteRequests = sqliteTable("quote_requests", {
  id: text("id").primaryKey(),
  companyName: text("company_name").notNull(),
  companyAccount: text("company_account").notNull(),
  companyEdrpou: text("company_edrpou"),
  contactName: text("contact_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  cargoType: text("cargo_type").notNull(),
  cargoVolume: text("cargo_volume").notNull(),
  transferType: text("transfer_type").notNull().default(""),
  accumulationTons: text("accumulation_tons").notNull().default(""),
  deliveryType: text("delivery_type").notNull().default(""),
  vesselsJson: text("vessels_json").notNull(),
  comment: text("comment").notNull(),
  status: text("status").notNull(),
  ipHash: text("ip_hash").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [
  index("quote_requests_status_created_idx").on(table.status, table.createdAt),
  index("quote_requests_email_created_idx").on(table.email, table.createdAt),
]);

export const quoteCaptchaChallenges = sqliteTable("quote_captcha_challenges", {
  id: text("id").primaryKey(),
  answerHash: text("answer_hash").notNull(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
}, (table) => [
  index("quote_captcha_expires_idx").on(table.expiresAt),
]);

export const quoteRateLimits = sqliteTable("quote_rate_limits", {
  key: text("key").primaryKey(),
  windowStartedAt: text("window_started_at").notNull(),
  requestCount: integer("request_count").notNull().default(0),
  updatedAt: text("updated_at").notNull(),
});
