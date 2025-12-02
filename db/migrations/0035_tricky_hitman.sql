CREATE TABLE `PointEventToMerchantStore` (
	`pointEventId` text,
	`merchantStoreId` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointEventId`) REFERENCES `PointEvent`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantStoreId`) REFERENCES `MerchantStore`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `pointEventToMerchantStorePointEventIdIdx` ON `PointEventToMerchantStore` (`pointEventId`);--> statement-breakpoint
ALTER TABLE `PointEvent` ADD `applicationStatus` text;--> statement-breakpoint
ALTER TABLE `PointEvent` ADD `pointCondition` text DEFAULT 'ONCE_PER_DAY' NOT NULL;--> statement-breakpoint
ALTER TABLE `PointEvent` ADD `merchantId` text REFERENCES Merchant(id);--> statement-breakpoint
CREATE INDEX `pointEventMerchantIdIdx` ON `PointEvent` (`merchantId`);