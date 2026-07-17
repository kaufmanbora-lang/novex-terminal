CREATE TABLE IF NOT EXISTS `human_check_challenges` (
  `id` text PRIMARY KEY NOT NULL,
  `ip_hash` text NOT NULL,
  `created_at` text NOT NULL,
  `expires_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `human_check_sessions` (
  `token_hash` text PRIMARY KEY NOT NULL,
  `ip_hash` text NOT NULL,
  `created_at` text NOT NULL,
  `expires_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `human_check_challenges_expires_idx` ON `human_check_challenges` (`expires_at`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `human_check_sessions_expires_idx` ON `human_check_sessions` (`expires_at`);
