CREATE TABLE `quote_captcha_challenges` (
	`id` text PRIMARY KEY NOT NULL,
	`answer_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `quote_captcha_expires_idx` ON `quote_captcha_challenges` (`expires_at`);--> statement-breakpoint
CREATE TABLE `quote_rate_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`window_started_at` text NOT NULL,
	`request_count` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `quote_requests` (
	`id` text PRIMARY KEY NOT NULL,
	`company_name` text NOT NULL,
	`company_account` text NOT NULL,
	`contact_name` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`cargo_type` text NOT NULL,
	`cargo_volume` text NOT NULL,
	`vessels_json` text NOT NULL,
	`comment` text NOT NULL,
	`status` text NOT NULL,
	`ip_hash` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `quote_requests_status_created_idx` ON `quote_requests` (`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `quote_requests_email_created_idx` ON `quote_requests` (`email`,`created_at`);