CREATE TABLE `drill_assessments` (
	`rep_id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`drill_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`rubric_version` text NOT NULL,
	`model` text,
	`audio_model` text,
	`evaluation_context` text,
	`result` text,
	`error` text,
	`started_at` integer,
	`analysis_token` text
);
--> statement-breakpoint
CREATE INDEX `idx_drill_assessments_user_created` ON `drill_assessments` (`user_id`,`created_at`);--> statement-breakpoint
ALTER TABLE `reps` ADD `drill_id` text;