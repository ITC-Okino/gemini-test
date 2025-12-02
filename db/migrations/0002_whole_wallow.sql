CREATE TABLE `PointRewardDonation` (
	`pointRewardId` text,
	`name` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
ALTER TABLE `Payment` ADD `pointRewardDonationId` text REFERENCES PointRewardDonation(id);--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_pointRewardDonationId_unique` ON `Payment` (`pointRewardDonationId`);--> statement-breakpoint
CREATE INDEX `paymentPointRewardDonationIdIdx` ON `Payment` (`pointRewardDonationId`);