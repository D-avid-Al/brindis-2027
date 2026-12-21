ALTER TABLE `wishes` ADD `shared_topic` text;--> statement-breakpoint
CREATE INDEX `wish_shared_topic` ON `wishes` (`shared_topic`,`uid`);