CREATE TABLE `site_pages` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`intro` text NOT NULL,
	`body` text NOT NULL,
	`image_url` text NOT NULL,
	`gradient_from` text NOT NULL,
	`gradient_to` text NOT NULL,
	`published` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `site_pages_slug_unique` ON `site_pages` (`slug`);--> statement-breakpoint
CREATE INDEX `site_pages_published_updated_idx` ON `site_pages` (`published`,`updated_at`);