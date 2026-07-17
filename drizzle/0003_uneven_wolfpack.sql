CREATE TABLE `portal_activity_events` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`event_type` text NOT NULL,
	`actor_user_id` text,
	`request_id` text,
	`lot_id` text,
	`contract_id` text,
	`invoice_id` text,
	`message` text NOT NULL,
	`metadata_json` text DEFAULT '{}' NOT NULL,
	`visible_to_client` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`actor_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`request_id`) REFERENCES `portal_service_requests`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`lot_id`) REFERENCES `portal_cargo_lots`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`contract_id`) REFERENCES `portal_contracts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`invoice_id`) REFERENCES `portal_invoices`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `portal_activity_client_created_idx` ON `portal_activity_events` (`client_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `portal_activity_lot_created_idx` ON `portal_activity_events` (`lot_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `portal_cargo_lots` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`request_id` text NOT NULL,
	`lot_number` text NOT NULL,
	`crop_type` text NOT NULL,
	`crop_grade` text,
	`harvest_year` integer NOT NULL,
	`country_of_origin` text NOT NULL,
	`planned_weight_kg` integer NOT NULL,
	`received_weight_kg` integer DEFAULT 0 NOT NULL,
	`shipped_weight_kg` integer DEFAULT 0 NOT NULL,
	`warehouse_location` text,
	`vessel_name` text,
	`planned_start_at` text NOT NULL,
	`planned_finish_at` text NOT NULL,
	`forecast_finish_at` text,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`request_id`) REFERENCES `portal_service_requests`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_lots_client_number_unique` ON `portal_cargo_lots` (`client_id`,`lot_number`);--> statement-breakpoint
CREATE INDEX `portal_lots_client_status_updated_idx` ON `portal_cargo_lots` (`client_id`,`status`,`updated_at`);--> statement-breakpoint
CREATE INDEX `portal_lots_request_idx` ON `portal_cargo_lots` (`request_id`);--> statement-breakpoint
CREATE TABLE `portal_clients` (
	`id` text PRIMARY KEY NOT NULL,
	`legal_name` text NOT NULL,
	`display_name` text NOT NULL,
	`edrpou` text,
	`vat_number` text,
	`billing_email` text NOT NULL,
	`phone` text NOT NULL,
	`legal_address` text NOT NULL,
	`status` text NOT NULL,
	`account_manager_user_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`archived_at` text,
	FOREIGN KEY (`account_manager_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_clients_edrpou_unique` ON `portal_clients` (`edrpou`);--> statement-breakpoint
CREATE INDEX `portal_clients_status_idx` ON `portal_clients` (`status`);--> statement-breakpoint
CREATE INDEX `portal_clients_account_manager_idx` ON `portal_clients` (`account_manager_user_id`);--> statement-breakpoint
CREATE TABLE `portal_contracts` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`contract_number` text NOT NULL,
	`title` text NOT NULL,
	`currency` text NOT NULL,
	`payment_terms_days` integer NOT NULL,
	`credit_limit_minor` integer NOT NULL,
	`signed_at` text,
	`valid_from` text NOT NULL,
	`valid_to` text NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_contracts_client_number_unique` ON `portal_contracts` (`client_id`,`contract_number`);--> statement-breakpoint
CREATE INDEX `portal_contracts_client_status_idx` ON `portal_contracts` (`client_id`,`status`);--> statement-breakpoint
CREATE TABLE `portal_document_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`document_id` text NOT NULL,
	`version_number` integer NOT NULL,
	`file_name` text NOT NULL,
	`mime_type` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`r2_key` text,
	`checksum_sha256` text,
	`scan_status` text NOT NULL,
	`uploaded_by_user_id` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`document_id`) REFERENCES `portal_documents`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`uploaded_by_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_document_versions_document_number_unique` ON `portal_document_versions` (`document_id`,`version_number`);--> statement-breakpoint
CREATE INDEX `portal_document_versions_client_document_idx` ON `portal_document_versions` (`client_id`,`document_id`);--> statement-breakpoint
CREATE TABLE `portal_documents` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`contract_id` text,
	`request_id` text,
	`lot_id` text,
	`invoice_id` text,
	`document_type` text NOT NULL,
	`title` text NOT NULL,
	`visibility` text NOT NULL,
	`status` text NOT NULL,
	`valid_from` text,
	`valid_until` text,
	`created_by_user_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`contract_id`) REFERENCES `portal_contracts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`request_id`) REFERENCES `portal_service_requests`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`lot_id`) REFERENCES `portal_cargo_lots`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`invoice_id`) REFERENCES `portal_invoices`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `portal_documents_client_type_updated_idx` ON `portal_documents` (`client_id`,`document_type`,`updated_at`);--> statement-breakpoint
CREATE INDEX `portal_documents_lot_idx` ON `portal_documents` (`lot_id`);--> statement-breakpoint
CREATE INDEX `portal_documents_invoice_idx` ON `portal_documents` (`invoice_id`);--> statement-breakpoint
CREATE TABLE `portal_invoices` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`contract_id` text,
	`request_id` text,
	`invoice_number` text NOT NULL,
	`currency` text NOT NULL,
	`subtotal_minor` integer NOT NULL,
	`vat_minor` integer DEFAULT 0 NOT NULL,
	`total_minor` integer NOT NULL,
	`paid_minor` integer DEFAULT 0 NOT NULL,
	`balance_minor` integer NOT NULL,
	`issued_at` text,
	`due_at` text,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`contract_id`) REFERENCES `portal_contracts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`request_id`) REFERENCES `portal_service_requests`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_invoices_client_number_unique` ON `portal_invoices` (`client_id`,`invoice_number`);--> statement-breakpoint
CREATE INDEX `portal_invoices_client_status_due_idx` ON `portal_invoices` (`client_id`,`status`,`due_at`);--> statement-breakpoint
CREATE INDEX `portal_invoices_request_idx` ON `portal_invoices` (`request_id`);--> statement-breakpoint
CREATE TABLE `portal_lot_stages` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`lot_id` text NOT NULL,
	`template_id` text,
	`sequence` integer NOT NULL,
	`name` text NOT NULL,
	`status` text NOT NULL,
	`progress_percent` integer DEFAULT 0 NOT NULL,
	`planned_start_at` text,
	`planned_finish_at` text,
	`forecast_finish_at` text,
	`actual_start_at` text,
	`actual_finish_at` text,
	`responsible_user_id` text,
	`delay_reason` text,
	`client_comment` text,
	`internal_comment` text,
	`version` integer DEFAULT 1 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`lot_id`) REFERENCES `portal_cargo_lots`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`responsible_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_lot_stages_lot_sequence_unique` ON `portal_lot_stages` (`lot_id`,`sequence`);--> statement-breakpoint
CREATE INDEX `portal_lot_stages_lot_sequence_idx` ON `portal_lot_stages` (`lot_id`,`sequence`);--> statement-breakpoint
CREATE INDEX `portal_lot_stages_client_status_finish_idx` ON `portal_lot_stages` (`client_id`,`status`,`planned_finish_at`);--> statement-breakpoint
CREATE TABLE `portal_memberships` (
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text NOT NULL,
	`status` text NOT NULL,
	`invited_by_user_id` text,
	`invited_at` text,
	`accepted_at` text,
	PRIMARY KEY(`client_id`, `user_id`),
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`invited_by_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `portal_memberships_user_status_idx` ON `portal_memberships` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `portal_memberships_client_role_idx` ON `portal_memberships` (`client_id`,`role`);--> statement-breakpoint
CREATE TABLE `portal_notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`user_id` text NOT NULL,
	`event_id` text,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`action_url` text,
	`read_at` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`event_id`) REFERENCES `portal_activity_events`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `portal_notifications_user_read_created_idx` ON `portal_notifications` (`user_id`,`read_at`,`created_at`);--> statement-breakpoint
CREATE INDEX `portal_notifications_client_created_idx` ON `portal_notifications` (`client_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `portal_price_quotes` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`request_id` text NOT NULL,
	`contract_id` text,
	`quote_number` text NOT NULL,
	`revision` integer NOT NULL,
	`currency` text NOT NULL,
	`subtotal_minor` integer NOT NULL,
	`discount_minor` integer DEFAULT 0 NOT NULL,
	`vat_minor` integer DEFAULT 0 NOT NULL,
	`total_minor` integer NOT NULL,
	`valid_until` text NOT NULL,
	`status` text NOT NULL,
	`issued_at` text,
	`accepted_at` text,
	`accepted_by_user_id` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`request_id`) REFERENCES `portal_service_requests`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`contract_id`) REFERENCES `portal_contracts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`accepted_by_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_quotes_client_number_revision_unique` ON `portal_price_quotes` (`client_id`,`quote_number`,`revision`);--> statement-breakpoint
CREATE INDEX `portal_quotes_request_revision_idx` ON `portal_price_quotes` (`request_id`,`revision`);--> statement-breakpoint
CREATE INDEX `portal_quotes_client_status_idx` ON `portal_price_quotes` (`client_id`,`status`);--> statement-breakpoint
CREATE TABLE `portal_quality_tests` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`lot_id` text NOT NULL,
	`sampled_at` text NOT NULL,
	`tested_at` text,
	`moisture_bps` integer,
	`impurity_bps` integer,
	`protein_bps` integer,
	`test_result` text NOT NULL,
	`laboratory_name` text NOT NULL,
	`certificate_document_id` text,
	`client_comment` text,
	`internal_comment` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`lot_id`) REFERENCES `portal_cargo_lots`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`certificate_document_id`) REFERENCES `portal_documents`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `portal_quality_tests_client_lot_tested_idx` ON `portal_quality_tests` (`client_id`,`lot_id`,`tested_at`);--> statement-breakpoint
CREATE INDEX `portal_quality_tests_result_idx` ON `portal_quality_tests` (`test_result`);--> statement-breakpoint
CREATE TABLE `portal_service_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`client_id` text NOT NULL,
	`contract_id` text,
	`request_number` text NOT NULL,
	`created_by_user_id` text,
	`service_type` text NOT NULL,
	`cargo_type` text NOT NULL,
	`planned_weight_kg` integer NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`transport_type` text NOT NULL,
	`desired_start_at` text NOT NULL,
	`desired_finish_at` text NOT NULL,
	`client_notes` text,
	`internal_notes` text,
	`status` text NOT NULL,
	`submitted_at` text,
	`approved_at` text,
	`version` integer DEFAULT 1 NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `portal_clients`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`contract_id`) REFERENCES `portal_contracts`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `portal_users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_requests_client_number_unique` ON `portal_service_requests` (`client_id`,`request_number`);--> statement-breakpoint
CREATE INDEX `portal_requests_client_status_created_idx` ON `portal_service_requests` (`client_id`,`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `portal_requests_contract_idx` ON `portal_service_requests` (`contract_id`);--> statement-breakpoint
CREATE TABLE `portal_users` (
	`id` text PRIMARY KEY NOT NULL,
	`auth_issuer` text NOT NULL,
	`auth_subject` text NOT NULL,
	`full_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`user_type` text NOT NULL,
	`locale` text DEFAULT 'uk' NOT NULL,
	`status` text NOT NULL,
	`last_login_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `portal_users_auth_identity_unique` ON `portal_users` (`auth_issuer`,`auth_subject`);--> statement-breakpoint
CREATE UNIQUE INDEX `portal_users_email_unique` ON `portal_users` (`email`);--> statement-breakpoint
CREATE INDEX `portal_users_type_status_idx` ON `portal_users` (`user_type`,`status`);