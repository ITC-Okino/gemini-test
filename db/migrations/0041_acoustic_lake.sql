CREATE TABLE `OAuthAccessToken` (
	`accessToken` text NOT NULL,
	`refreshToken` text,
	`accessTokenExpiresAt` integer NOT NULL,
	`refreshTokenExpiresAt` integer,
	`clientId` text NOT NULL,
	`userId` text NOT NULL,
	`scopes` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`clientId`) REFERENCES `OAuthApplication`(`clientId`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `OAuthAccessToken_accessToken_unique` ON `OAuthAccessToken` (`accessToken`);--> statement-breakpoint
CREATE TABLE `OAuthApplication` (
	`clientId` text NOT NULL,
	`clientSecret` text NOT NULL,
	`name` text NOT NULL,
	`redirectURLs` text NOT NULL,
	`metadata` text,
	`type` text NOT NULL,
	`disabled` integer DEFAULT false NOT NULL,
	`userId` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `OAuthApplication_clientId_unique` ON `OAuthApplication` (`clientId`);--> statement-breakpoint
CREATE TABLE `OAuthConsent` (
	`userId` text NOT NULL,
	`clientId` text NOT NULL,
	`scopes` text NOT NULL,
	`consentGiven` integer DEFAULT false NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`clientId`) REFERENCES `OAuthApplication`(`clientId`) ON UPDATE no action ON DELETE no action
);
