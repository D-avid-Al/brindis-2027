CREATE TABLE `ai_topics` (`id` text PRIMARY KEY NOT NULL, `name` text NOT NULL UNIQUE, `why` text NOT NULL);--> statement-breakpoint
ALTER TABLE `wishes` ADD `ai_opt_in` integer NOT NULL DEFAULT 0;--> statement-breakpoint
ALTER TABLE `wishes` ADD `ai_reviewed_at` integer;--> statement-breakpoint
ALTER TABLE `wishes` ADD `ai_topic` text;--> statement-breakpoint
CREATE INDEX `wish_ai_pending` ON `wishes` (`ai_opt_in`,`ai_reviewed_at`,`created`);
