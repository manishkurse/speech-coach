CREATE TABLE `reps` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`prompt` text NOT NULL,
	`created_at` text NOT NULL,
	`duration` real NOT NULL,
	`mime` text NOT NULL,
	`bytes` integer NOT NULL,
	`audio_key` text NOT NULL,
	`status` text DEFAULT 'saved' NOT NULL,
	`transcript` text,
	`words` text,
	`metrics` text,
	`error` text,
	`analysis_started` integer,
	`analysis_token` text
);
--> statement-breakpoint
CREATE INDEX `idx_reps_user_created` ON `reps` (`user_id`,`created_at`);