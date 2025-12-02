ALTER TABLE `ContentsInformation` ADD `heading` text;--> statement-breakpoint
ALTER TABLE `ContentsInformation` ADD `searchCondition` text DEFAULT 'AND' NOT NULL;