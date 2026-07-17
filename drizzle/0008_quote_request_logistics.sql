ALTER TABLE `quote_requests` ADD COLUMN `transfer_type` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `quote_requests` ADD COLUMN `accumulation_tons` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `quote_requests` ADD COLUMN `delivery_type` text DEFAULT '' NOT NULL;
