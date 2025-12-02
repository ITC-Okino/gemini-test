CREATE TABLE `ProviderDivision` (
	`customId` text NOT NULL,
	`name` text NOT NULL,
	`signature` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ProviderDivision_customId_unique` ON `ProviderDivision` (`customId`);--> statement-breakpoint
ALTER TABLE `PointEvent` ADD `providerDivisionId` text REFERENCES ProviderDivision(id);