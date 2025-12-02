DROP TABLE `ContentsProcessBody`;--> statement-breakpoint
ALTER TABLE `ContentsProcess` ADD `displayOrder` integer;--> statement-breakpoint
CREATE INDEX `contentsProcessDisplayOrderCreatedAtIdx` ON `ContentsProcess` (`displayOrder`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsProcessStatusCreatedAtIdx` ON `ContentsProcess` (`status`);--> statement-breakpoint
ALTER TABLE `ContentsProcess` DROP COLUMN `slug`;--> statement-breakpoint
ALTER TABLE `ContentsProcess` DROP COLUMN `iconUrl`;