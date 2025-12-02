CREATE TABLE `userAuthAccounts` (
	`accountId` text NOT NULL,
	`providerId` text NOT NULL,
	`userId` text NOT NULL,
	`accessToken` text,
	`refreshToken` text,
	`idToken` text,
	`accessTokenExpiresAt` integer,
	`refreshTokenExpiresAt` integer,
	`scope` text,
	`password` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `userAuthSessions` (
	`expiresAt` integer NOT NULL,
	`token` text NOT NULL,
	`ipAddress` text,
	`userAgent` text,
	`userId` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `userAuthSessions_token_unique` ON `userAuthSessions` (`token`);--> statement-breakpoint
CREATE INDEX `userAuthSessionTokenIdx` ON `userAuthSessions` (`token`);--> statement-breakpoint
CREATE INDEX `userAuthSessionExpiresAtIdx` ON `userAuthSessions` (`expiresAt`);--> statement-breakpoint
CREATE TABLE `userAuthVerifications` (
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `userAuthVerificationsIdentifierIdx` ON `userAuthVerifications` (`identifier`);--> statement-breakpoint
CREATE INDEX `userAuthVerificationsExpiresAtIdx` ON `userAuthVerifications` (`expiresAt`);--> statement-breakpoint
DROP INDEX `emailIdx`;