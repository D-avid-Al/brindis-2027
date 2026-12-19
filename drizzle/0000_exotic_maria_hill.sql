CREATE TABLE `circles` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`topic` text NOT NULL,
	`title` text NOT NULL,
	`goal` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `members` (
	`circle` text NOT NULL,
	`uid` text NOT NULL,
	`alias` text NOT NULL,
	`since` integer NOT NULL,
	PRIMARY KEY(`circle`, `uid`)
);
--> statement-breakpoint
CREATE INDEX `joined_by` ON `members` (`uid`);--> statement-breakpoint
CREATE TABLE `notes` (
	`id` text PRIMARY KEY NOT NULL,
	`circle` text NOT NULL,
	`uid` text NOT NULL,
	`body` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `circle_messages` ON `notes` (`circle`,`created`);--> statement-breakpoint
CREATE TABLE `settings` (
	`subject` text PRIMARY KEY NOT NULL,
	`paused` integer DEFAULT 0 NOT NULL,
	`tip` text
);
--> statement-breakpoint
CREATE TABLE `steps` (
	`id` text PRIMARY KEY NOT NULL,
	`circle` text NOT NULL,
	`author` text NOT NULL,
	`body` text NOT NULL,
	`volunteer` text,
	`due` text,
	`done` integer DEFAULT 0 NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `circle_plan` ON `steps` (`circle`,`created`);--> statement-breakpoint
CREATE TABLE `wishes` (
	`id` text PRIMARY KEY NOT NULL,
	`uid` text NOT NULL,
	`body` text NOT NULL,
	`preference` text,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `wish_owner` ON `wishes` (`uid`,`created`);