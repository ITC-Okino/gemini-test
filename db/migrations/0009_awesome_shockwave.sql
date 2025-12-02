DROP TABLE `ContentsLocalToCategory`;--> statement-breakpoint
DROP TABLE `ContentsProcessToCategory`;--> statement-breakpoint
ALTER TABLE `ContentsLocal` ADD `categoryId` text REFERENCES ContentsLocalCategory(id);--> statement-breakpoint
ALTER TABLE `ContentsLocal` ADD `linkUrl` text;--> statement-breakpoint
CREATE INDEX `contentsLocalCategoryIdIdx` ON `ContentsLocal` (`categoryId`);--> statement-breakpoint
ALTER TABLE `ContentsLocal` DROP COLUMN `priorityPeriod`;--> statement-breakpoint
ALTER TABLE `ContentsLocal` DROP COLUMN `priorityStartAt`;--> statement-breakpoint
ALTER TABLE `ContentsLocal` DROP COLUMN `priorityEndAt`;--> statement-breakpoint
ALTER TABLE `ContentsProcess` ADD `categoryId` text REFERENCES ContentsProcessCategory(id);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryIdIdx` ON `ContentsProcess` (`categoryId`);--> statement-breakpoint
ALTER TABLE `ContentsProcess` DROP COLUMN `priorityPeriod`;--> statement-breakpoint
ALTER TABLE `ContentsProcess` DROP COLUMN `priorityStartAt`;--> statement-breakpoint
ALTER TABLE `ContentsProcess` DROP COLUMN `priorityEndAt`;