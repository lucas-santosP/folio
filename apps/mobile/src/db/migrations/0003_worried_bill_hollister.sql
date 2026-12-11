CREATE TABLE `shares` (
	`date` text PRIMARY KEY NOT NULL,
	`share_id` text NOT NULL,
	`share_key` text NOT NULL,
	`entry_updated_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `shares_share_id_unique` ON `shares` (`share_id`);