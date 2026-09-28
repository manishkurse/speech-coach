CREATE TABLE `baseline_assessments` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`rep_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`self_reported` text NOT NULL,
	`rubric_version` text NOT NULL,
	`model` text,
	`response_id` text,
	`evaluation_context` text,
	`judge_output` text,
	`gap_profile` text,
	`error` text,
	`started_at` integer,
	`analysis_token` text
);
--> statement-breakpoint
CREATE INDEX `idx_baseline_user_created` ON `baseline_assessments` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_baseline_user_rep` ON `baseline_assessments` (`user_id`,`rep_id`);