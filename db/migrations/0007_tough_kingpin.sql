CREATE TABLE `MerchantCouponStore` (
	`merchantCouponId` text NOT NULL,
	`merchantStoreId` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`merchantCouponId`) REFERENCES `MerchantCoupon`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantStoreId`) REFERENCES `MerchantStore`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `merchantCouponStoreIdIdx` ON `MerchantCouponStore` (`merchantCouponId`);--> statement-breakpoint
CREATE INDEX `merchantCouponStoreMerchantStoreIdIdx` ON `MerchantCouponStore` (`merchantStoreId`);--> statement-breakpoint
CREATE TABLE `MerchantCouponUsage` (
	`merchantCouponId` text NOT NULL,
	`userAccountId` text NOT NULL,
	`name` text NOT NULL,
	`acquiredAt` integer NOT NULL,
	`usedAt` integer,
	`status` text DEFAULT 'UNUSED' NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`merchantCouponId`) REFERENCES `MerchantCoupon`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`userAccountId`) REFERENCES `UserAccount`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `merchantCouponUsageMerchantCouponIdIdx` ON `MerchantCouponUsage` (`merchantCouponId`);--> statement-breakpoint
CREATE INDEX `merchantCouponUsageUserAccountIdIdx` ON `MerchantCouponUsage` (`userAccountId`);--> statement-breakpoint
CREATE INDEX `merchantCouponUsageStatusIdx` ON `MerchantCouponUsage` (`status`);--> statement-breakpoint
CREATE INDEX `merchantCouponUsageAcquiredAtIdx` ON `MerchantCouponUsage` (`acquiredAt`);--> statement-breakpoint
CREATE INDEX `merchantCouponUsageUsedAtIdx` ON `MerchantCouponUsage` (`usedAt`);--> statement-breakpoint
CREATE TABLE `MerchantCoupon` (
	`name` text NOT NULL,
	`type` text DEFAULT 'DISPLAY' NOT NULL,
	`discountAmount` integer NOT NULL,
	`description` text NOT NULL,
	`expiresAt` integer NOT NULL,
	`terms` text,
	`notes` text,
	`status` text DEFAULT 'INACTIVE' NOT NULL,
	`merchantId` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`merchantId`) REFERENCES `Merchant`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `merchantCouponNameIdx` ON `MerchantCoupon` (`name`);--> statement-breakpoint
CREATE INDEX `merchantCouponTypeIdx` ON `MerchantCoupon` (`type`);--> statement-breakpoint
CREATE INDEX `merchantCouponMerchantIdIdx` ON `MerchantCoupon` (`merchantId`);--> statement-breakpoint
CREATE INDEX `merchantCouponExpiresAtIdx` ON `MerchantCoupon` (`expiresAt`);--> statement-breakpoint
DROP INDEX `merchantMemberIdIdx`;--> statement-breakpoint
DROP INDEX `merchantIdIdx`;--> statement-breakpoint
CREATE INDEX `merchantMemberUserIdIdx` ON `MerchantMember` (`userId`);--> statement-breakpoint
CREATE INDEX `merchantMemberMerchantIdIdx` ON `MerchantMember` (`merchantId`);--> statement-breakpoint
DROP INDEX `customIdIdx`;--> statement-breakpoint
DROP INDEX `nameIdx`;--> statement-breakpoint
DROP INDEX `bankAccountIdIdx`;--> statement-breakpoint
CREATE INDEX `merchantCustomIdIdx` ON `Merchant` (`customId`);--> statement-breakpoint
CREATE INDEX `merchantNameIdx` ON `Merchant` (`name`);--> statement-breakpoint
CREATE INDEX `merchantBankAccountIdIdx` ON `Merchant` (`bankAccountId`);