CREATE TABLE `PointRewardOPGift` (
	`pointRewardId` text NOT NULL,
	`giftCode` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`expirationLabel` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `PointRewardOPGiftAlert` (
	`pointRewardId` text NOT NULL,
	`alertThreshold` integer DEFAULT 100 NOT NULL,
	`lastNotifiedAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `PointRewardOPGiftAlert_pointRewardId_unique` ON `PointRewardOPGiftAlert` (`pointRewardId`);--> statement-breakpoint
CREATE TABLE `OPGiftCardStockUpload` (
	`operationId` text NOT NULL,
	`pointRewardId` text NOT NULL,
	`operation` text DEFAULT 'ADD' NOT NULL,
	`status` text DEFAULT 'PENDING' NOT NULL,
	`startCardNo` text NOT NULL,
	`endCardNo` text NOT NULL,
	`recordCount` integer NOT NULL,
	`processed` integer DEFAULT 0 NOT NULL,
	`uploadedAt` integer,
	`uploadedById` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`uploadedById`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `opGiftOperationIdStartCardNoUnique` ON `OPGiftCardStockUpload` (`operationId`,`startCardNo`);--> statement-breakpoint
CREATE INDEX `opGiftUploadedAtIdx` ON `OPGiftCardStockUpload` (`uploadedAt`);--> statement-breakpoint
CREATE INDEX `opGiftUploadedByIdIdx` ON `OPGiftCardStockUpload` (`uploadedById`);--> statement-breakpoint
CREATE INDEX `opGiftOperationIdIdx` ON `OPGiftCardStockUpload` (`operationId`);--> statement-breakpoint
CREATE TABLE `OPGiftCardStock` (
	`giftCode` text NOT NULL,
	`point` integer,
	`pointRewardId` text NOT NULL,
	`activated` integer DEFAULT false NOT NULL,
	`activatedAt` integer,
	`deleted` integer DEFAULT false NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `OPGiftCardStock_giftCode_unique` ON `OPGiftCardStock` (`giftCode`);--> statement-breakpoint
CREATE INDEX `opGiftActivatedDeletedIdx` ON `OPGiftCardStock` (`activated`,`deleted`);--> statement-breakpoint
CREATE INDEX `opGiftRewardActivatedDeletedIdx` ON `OPGiftCardStock` (`pointRewardId`,`activated`,`deleted`);--> statement-breakpoint
ALTER TABLE `Payment` ADD `pointRewardOPGiftId` text REFERENCES PointRewardOPGift(id);