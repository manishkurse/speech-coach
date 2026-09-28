CREATE TABLE `communication_profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`selected_gaps` text NOT NULL,
	`free_text` text NOT NULL,
	`interpretation` text NOT NULL,
	`model` text,
	`response_id` text,
	`updated_at` text NOT NULL
);
