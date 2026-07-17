CREATE TABLE IF NOT EXISTS `admin_auth_limits` (
  `key` text PRIMARY KEY NOT NULL,
  `window_started_at` text NOT NULL,
  `failure_count` integer NOT NULL,
  `updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `admin_auth_limits_updated_idx`
  ON `admin_auth_limits` (`updated_at`);
