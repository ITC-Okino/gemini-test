CREATE TABLE `Accounts` (
	`userId` text NOT NULL,
	`type` text NOT NULL,
	`provider` text NOT NULL,
	`providerAccountId` text NOT NULL,
	`refresh_token` text,
	`access_token` text,
	`expires_at` integer,
	`token_type` text,
	`scope` text,
	`id_token` text,
	`session_state` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	PRIMARY KEY(`provider`, `providerAccountId`),
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `accountUserIdIdx` ON `Accounts` (`userId`);--> statement-breakpoint
CREATE TABLE `APILog` (
	`type` text NOT NULL,
	`path` text NOT NULL,
	`method` text NOT NULL,
	`request` text,
	`status` integer NOT NULL,
	`statusText` text NOT NULL,
	`response` text,
	`tranNo` text,
	`tranNo2` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `BankAccounts` (
	`bankCode` text NOT NULL,
	`branchCode` text NOT NULL,
	`accountType` text NOT NULL,
	`accountNumber` text NOT NULL,
	`accountName` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `Sessions` (
	`sessionToken` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`expires` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sessionUserIdIdx` ON `Sessions` (`userId`);--> statement-breakpoint
CREATE TABLE `Users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text,
	`emailVerified` integer,
	`image` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Users_email_unique` ON `Users` (`email`);--> statement-breakpoint
CREATE INDEX `emailIdx` ON `Users` (`email`);--> statement-breakpoint
CREATE TABLE `VerificationTokens` (
	`identifier` text NOT NULL,
	`token` text NOT NULL,
	`expires` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	PRIMARY KEY(`identifier`, `token`)
);
--> statement-breakpoint
CREATE TABLE `ContentsLocalCategory` (
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`image` text,
	`displayOrder` integer DEFAULT 0 NOT NULL,
	`description` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsLocalCategory_name_unique` ON `ContentsLocalCategory` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsLocalCategory_slug_unique` ON `ContentsLocalCategory` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsLocalCategoryNameIdx` ON `ContentsLocalCategory` (`name`);--> statement-breakpoint
CREATE INDEX `contentsLocalCategorySlugIdx` ON `ContentsLocalCategory` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsLocalCategoryDisplayOrderIdx` ON `ContentsLocalCategory` (`displayOrder`);--> statement-breakpoint
CREATE TABLE `ContentsProcessCategory` (
	`name` text NOT NULL,
	`displayOrder` integer DEFAULT 0 NOT NULL,
	`displayTarget` text DEFAULT 'ALL' NOT NULL,
	`memberAgeMin` integer,
	`memberAgeMax` integer,
	`residenceArea` text,
	`interestedGenres` text,
	`married` integer,
	`hasChildren` integer,
	`childGender` text DEFAULT 'UNSPECIFIED',
	`childAgeMin` integer,
	`childAgeMax` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsProcessCategory_name_unique` ON `ContentsProcessCategory` (`name`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryNameIdx` ON `ContentsProcessCategory` (`name`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryDisplayOrderIdx` ON `ContentsProcessCategory` (`displayOrder`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryDisplayTargetIdx` ON `ContentsProcessCategory` (`displayTarget`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryMemberAgeIdx` ON `ContentsProcessCategory` (`memberAgeMin`,`memberAgeMax`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryMarriedIdx` ON `ContentsProcessCategory` (`married`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryHasChildrenIdx` ON `ContentsProcessCategory` (`hasChildren`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryChildGenderIdx` ON `ContentsProcessCategory` (`childGender`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryChildAgeIdx` ON `ContentsProcessCategory` (`childAgeMin`,`childAgeMax`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryResidenceAreaIdx` ON `ContentsProcessCategory` (`residenceArea`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryInterestedGenresIdx` ON `ContentsProcessCategory` (`interestedGenres`);--> statement-breakpoint
CREATE TABLE `MerchantMember` (
	`userId` text NOT NULL,
	`merchantId` text NOT NULL,
	`name` text NOT NULL,
	`nameKana` text NOT NULL,
	`status` text DEFAULT 'ACTIVE' NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantId`) REFERENCES `Merchant`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `MerchantMember_userId_unique` ON `MerchantMember` (`userId`);--> statement-breakpoint
CREATE INDEX `merchantMemberIdIdx` ON `MerchantMember` (`userId`);--> statement-breakpoint
CREATE INDEX `merchantIdIdx` ON `MerchantMember` (`merchantId`);--> statement-breakpoint
CREATE TABLE `MerchantStoreMember` (
	`merchantStoreId` text NOT NULL,
	`userId` text NOT NULL,
	`name` text NOT NULL,
	`nameKana` text NOT NULL,
	`status` text DEFAULT 'ACTIVE' NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`merchantStoreId`) REFERENCES `MerchantStore`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `merchantStoreMemberUnique` ON `MerchantStoreMember` (`merchantStoreId`,`userId`);--> statement-breakpoint
CREATE INDEX `merchantStoreIdIdx` ON `MerchantStoreMember` (`merchantStoreId`);--> statement-breakpoint
CREATE INDEX `storeUserIdIdx` ON `MerchantStoreMember` (`userId`);--> statement-breakpoint
CREATE TABLE `MerchantStore` (
	`merchantId` text NOT NULL,
	`name` text NOT NULL,
	`status` text DEFAULT 'ACTIVE' NOT NULL,
	`genre` text NOT NULL,
	`description` text NOT NULL,
	`zip` text NOT NULL,
	`prefecture` text NOT NULL,
	`city` text NOT NULL,
	`address1` text NOT NULL,
	`googleMapUrl` text NOT NULL,
	`tel` text NOT NULL,
	`email` text NOT NULL,
	`terminalId` text NOT NULL,
	`url` text,
	`closedDay` text,
	`businessHours` text,
	`published` integer DEFAULT false NOT NULL,
	`publishedChangedAt` integer NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`merchantId`) REFERENCES `Merchant`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `MerchantStore_terminalId_unique` ON `MerchantStore` (`terminalId`);--> statement-breakpoint
CREATE INDEX `merchantStoreMerchantIdIdx` ON `MerchantStore` (`merchantId`);--> statement-breakpoint
CREATE INDEX `merchantStoreNameIdx` ON `MerchantStore` (`merchantId`,`name`);--> statement-breakpoint
CREATE INDEX `merchantStoreGenreIdx` ON `MerchantStore` (`merchantId`,`genre`);--> statement-breakpoint
CREATE INDEX `merchantStoreTerminalIdIdx` ON `MerchantStore` (`merchantId`,`terminalId`);--> statement-breakpoint
CREATE INDEX `merchantStoreCreatedAtIdx` ON `MerchantStore` (`merchantId`,`createdAt`);--> statement-breakpoint
CREATE TABLE `Merchant` (
	`customId` text NOT NULL,
	`name` text NOT NULL,
	`representative` text NOT NULL,
	`representativeKana` text NOT NULL,
	`tel` text NOT NULL,
	`zip` text NOT NULL,
	`prefecture` text NOT NULL,
	`city` text NOT NULL,
	`address1` text NOT NULL,
	`bankAccountId` text NOT NULL,
	`status` text DEFAULT 'INACTIVE' NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`bankAccountId`) REFERENCES `BankAccounts`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Merchant_customId_unique` ON `Merchant` (`customId`);--> statement-breakpoint
CREATE INDEX `customIdIdx` ON `Merchant` (`customId`);--> statement-breakpoint
CREATE INDEX `nameIdx` ON `Merchant` (`name`);--> statement-breakpoint
CREATE INDEX `bankAccountIdIdx` ON `Merchant` (`bankAccountId`);--> statement-breakpoint
CREATE TABLE `PaymentOrderToken` (
	`paymentOrderId` text NOT NULL,
	`cardNo` text NOT NULL,
	`cardToken` text NOT NULL,
	`shouldUsePoint` integer DEFAULT false NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`paymentOrderId`) REFERENCES `PaymentOrder`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `paymentOrderTokenPaymentOrderIdIdx` ON `PaymentOrderToken` (`paymentOrderId`);--> statement-breakpoint
CREATE TABLE `PaymentOrder` (
	`userAccountId` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userAccountId`) REFERENCES `UserAccount`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `paymentOrderUserAccountIdIdx` ON `PaymentOrder` (`userAccountId`);--> statement-breakpoint
CREATE TABLE `PaymentTransaction` (
	`paymentId` text NOT NULL,
	`type` text NOT NULL,
	`status` text NOT NULL,
	`operationType` text,
	`orderNo` text NOT NULL,
	`reqNo` text NOT NULL,
	`cardNo` text,
	`cardToken` text,
	`volume` integer,
	`volumeType` text,
	`valueUsed` integer,
	`valueCharged` integer,
	`valueBalance` integer,
	`valueIncentive` integer,
	`pointUsed` integer,
	`pointCharged` integer,
	`pointBalance` integer,
	`pointIncentive` integer,
	`tranNo` text,
	`tranNo2` text,
	`originalErrorCode` text,
	`originalErrorMessage` text,
	`referencePaymentTransactionId` text,
	`timeout` integer DEFAULT false NOT NULL,
	`tranAt` integer NOT NULL,
	`providerTerminalId` text,
	`merchantId` text,
	`merchantStoreId` text,
	`merchantStoreTerminalId` text,
	`userAccountId` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`paymentId`) REFERENCES `Payment`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`referencePaymentTransactionId`) REFERENCES `PaymentTransaction`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantId`) REFERENCES `Merchant`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantStoreId`) REFERENCES `MerchantStore`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`userAccountId`) REFERENCES `UserAccount`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `PaymentTransaction_referencePaymentTransactionId_unique` ON `PaymentTransaction` (`referencePaymentTransactionId`);--> statement-breakpoint
CREATE UNIQUE INDEX `paymentTransactionPaymentIdTypeIdx` ON `PaymentTransaction` (`paymentId`,`type`);--> statement-breakpoint
CREATE INDEX `paymentTransactionStatusIdx` ON `PaymentTransaction` (`status`);--> statement-breakpoint
CREATE INDEX `paymentTransactionProviderTerminalIdIdx` ON `PaymentTransaction` (`providerTerminalId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantIdIdx` ON `PaymentTransaction` (`merchantId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantStoreIdIdx` ON `PaymentTransaction` (`merchantStoreId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantStoreTerminalIdIdx` ON `PaymentTransaction` (`merchantStoreTerminalId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionUserAccountIdIdx` ON `PaymentTransaction` (`userAccountId`);--> statement-breakpoint
CREATE TABLE `Payment` (
	`type` text NOT NULL,
	`methodType` text,
	`status` text NOT NULL,
	`cardNo` text,
	`cardToken` text,
	`price` integer NOT NULL,
	`providerTerminalId` text,
	`merchantStoreTerminalId` text,
	`userAccountId` text,
	`referencePaymentId` text,
	`paymentOrderId` text,
	`paymentOrderTokenId` text,
	`tranAt` integer NOT NULL,
	`merchantId` text,
	`merchantStoreId` text,
	`pointEventId` text,
	`pointEventLocationId` text,
	`pointRewardId` text,
	`pointRewardShipmentId` text,
	`pointRewardUsageId` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userAccountId`) REFERENCES `UserAccount`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`referencePaymentId`) REFERENCES `Payment`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`paymentOrderId`) REFERENCES `PaymentOrder`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`paymentOrderTokenId`) REFERENCES `PaymentOrderToken`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantId`) REFERENCES `Merchant`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`merchantStoreId`) REFERENCES `MerchantStore`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pointEventId`) REFERENCES `PointEvent`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pointEventLocationId`) REFERENCES `PointEventLocation`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pointRewardShipmentId`) REFERENCES `PointRewardShipment`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pointRewardUsageId`) REFERENCES `PointRewardUsage`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_referencePaymentId_unique` ON `Payment` (`referencePaymentId`);--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_paymentOrderId_unique` ON `Payment` (`paymentOrderId`);--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_paymentOrderTokenId_unique` ON `Payment` (`paymentOrderTokenId`);--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_pointEventLocationId_unique` ON `Payment` (`pointEventLocationId`);--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_pointRewardShipmentId_unique` ON `Payment` (`pointRewardShipmentId`);--> statement-breakpoint
CREATE UNIQUE INDEX `Payment_pointRewardUsageId_unique` ON `Payment` (`pointRewardUsageId`);--> statement-breakpoint
CREATE INDEX `paymentUserAccountIdIdx` ON `Payment` (`userAccountId`);--> statement-breakpoint
CREATE INDEX `paymentOrderIdIdx` ON `Payment` (`paymentOrderId`);--> statement-breakpoint
CREATE INDEX `paymentOrderTokenIdIdx` ON `Payment` (`paymentOrderTokenId`);--> statement-breakpoint
CREATE INDEX `paymentTranAtIdx` ON `Payment` (`tranAt`);--> statement-breakpoint
CREATE INDEX `paymentMerchantIdIdx` ON `Payment` (`merchantId`);--> statement-breakpoint
CREATE INDEX `paymentMerchantStoreIdIdx` ON `Payment` (`merchantStoreId`);--> statement-breakpoint
CREATE INDEX `paymentPointEventIdIdx` ON `Payment` (`pointEventId`);--> statement-breakpoint
CREATE INDEX `paymentPointEventLocationIdIdx` ON `Payment` (`pointEventLocationId`);--> statement-breakpoint
CREATE INDEX `paymentPointRewardIdIdx` ON `Payment` (`pointRewardId`);--> statement-breakpoint
CREATE INDEX `paymentPointRewardShipmentIdIdx` ON `Payment` (`pointRewardShipmentId`);--> statement-breakpoint
CREATE INDEX `paymentPointRewardUsageIdIdx` ON `Payment` (`pointRewardUsageId`);--> statement-breakpoint
CREATE TABLE `PointCategory` (
	`name` text NOT NULL,
	`fixed` integer DEFAULT false NOT NULL,
	`displayOrder` integer NOT NULL,
	`description` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `PointCategory_name_unique` ON `PointCategory` (`name`);--> statement-breakpoint
CREATE INDEX `pointCategoryNameIdx` ON `PointCategory` (`name`);--> statement-breakpoint
CREATE INDEX `pointCategoryDisplayOrderIdx` ON `PointCategory` (`displayOrder`);--> statement-breakpoint
CREATE TABLE `PointEventLocation` (
	`pointEventId` text,
	`latitude` real,
	`longitude` real,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointEventId`) REFERENCES `PointEvent`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `pointEventLocationPointEventIdIdx` ON `PointEventLocation` (`pointEventId`);--> statement-breakpoint
CREATE TABLE `PointEvent` (
	`name` text NOT NULL,
	`rewardPoint` integer NOT NULL,
	`pointCategoryId` text NOT NULL,
	`limitPoint` integer NOT NULL,
	`validFrom` integer NOT NULL,
	`validTo` integer NOT NULL,
	`latitude` real NOT NULL,
	`longitude` real NOT NULL,
	`description` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointCategoryId`) REFERENCES `PointCategory`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `pointEventNameIdx` ON `PointEvent` (`name`);--> statement-breakpoint
CREATE INDEX `pointEventValidFromIdx` ON `PointEvent` (`validFrom`);--> statement-breakpoint
CREATE INDEX `pointEventValidToIdx` ON `PointEvent` (`validTo`);--> statement-breakpoint
CREATE INDEX `pointEventPointCategoryIdIdx` ON `PointEvent` (`pointCategoryId`);--> statement-breakpoint
CREATE TABLE `PointRewardShipment` (
	`pointRewardId` text,
	`count` integer NOT NULL,
	`name` text NOT NULL,
	`zip` text NOT NULL,
	`prefecture` text NOT NULL,
	`city` text NOT NULL,
	`address1` text NOT NULL,
	`shipped` integer DEFAULT false NOT NULL,
	`shippedAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `pointRewardShipmentShippedIdx` ON `PointRewardShipment` (`shipped`);--> statement-breakpoint
CREATE TABLE `PointRewardUsage` (
	`pointRewardId` text,
	`name` text NOT NULL,
	`used` integer DEFAULT false NOT NULL,
	`usedAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`pointRewardId`) REFERENCES `PointReward`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `pointRewardUsageUsedIdx` ON `PointRewardUsage` (`used`);--> statement-breakpoint
CREATE TABLE `PointReward` (
	`name` text NOT NULL,
	`image` text NOT NULL,
	`category` text NOT NULL,
	`limitCount` integer,
	`requiredPoint` integer NOT NULL,
	`rewardEndAt` integer NOT NULL,
	`validUntil` integer,
	`description` text NOT NULL,
	`notice` text,
	`status` text DEFAULT 'INACTIVE' NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `pointRewardNameIdx` ON `PointReward` (`name`);--> statement-breakpoint
CREATE INDEX `pointRewardCategoryIdx` ON `PointReward` (`category`);--> statement-breakpoint
CREATE INDEX `pointRewardRewardEndAtIdx` ON `PointReward` (`rewardEndAt`);--> statement-breakpoint
CREATE INDEX `pointRewardValidUntilIdx` ON `PointReward` (`validUntil`);--> statement-breakpoint
CREATE TABLE `ProviderAlert` (
	`cardStock` integer NOT NULL,
	`lastNotifiedAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ProviderCardStockUpload` (
	`digitalGiftId` text,
	`operationId` text NOT NULL,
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
	FOREIGN KEY (`uploadedById`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `operationIdStartCardNoUnique` ON `ProviderCardStockUpload` (`operationId`,`startCardNo`);--> statement-breakpoint
CREATE INDEX `uploadedAtIdx` ON `ProviderCardStockUpload` (`uploadedAt`);--> statement-breakpoint
CREATE INDEX `uploadedByIdIdx` ON `ProviderCardStockUpload` (`uploadedById`);--> statement-breakpoint
CREATE INDEX `operationIdIdx` ON `ProviderCardStockUpload` (`operationId`);--> statement-breakpoint
CREATE INDEX `digitalGiftIdIdx` ON `ProviderCardStockUpload` (`digitalGiftId`);--> statement-breakpoint
CREATE TABLE `ProviderCardStock` (
	`cardNo` text NOT NULL,
	`pinCode` text NOT NULL,
	`activated` integer DEFAULT false NOT NULL,
	`activatedAt` integer,
	`invalid` integer DEFAULT false NOT NULL,
	`deleted` integer DEFAULT false NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ProviderCardStock_cardNo_unique` ON `ProviderCardStock` (`cardNo`);--> statement-breakpoint
CREATE INDEX `activatedDeletedInvalidIdx` ON `ProviderCardStock` (`activated`,`deleted`,`invalid`);--> statement-breakpoint
CREATE INDEX `activatedDeletedInvalidCardNoIdx` ON `ProviderCardStock` (`activated`,`deleted`,`invalid`,`cardNo`);--> statement-breakpoint
CREATE TABLE `ProviderMember` (
	`userId` text NOT NULL,
	`customId` text,
	`name` text,
	`nameKana` text,
	`role` text DEFAULT 'MEMBER' NOT NULL,
	`status` text DEFAULT 'ACTIVE' NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `Users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ProviderMember_userId_unique` ON `ProviderMember` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `userUniqueIdx` ON `ProviderMember` (`userId`);--> statement-breakpoint
CREATE INDEX `providerMemberIdIdx` ON `ProviderMember` (`userId`);--> statement-breakpoint
CREATE TABLE `UserAccountCard` (
	`userAccountId` text NOT NULL,
	`cardNo` text NOT NULL,
	`pinCode` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userAccountId`) REFERENCES `UserAccount`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `UserAccountCard_userAccountId_unique` ON `UserAccountCard` (`userAccountId`);--> statement-breakpoint
CREATE INDEX `userAccountCardUserAccountIdIdx` ON `UserAccountCard` (`userAccountId`);--> statement-breakpoint
CREATE TABLE `UserAccount` (
	`userId` text,
	`name` text NOT NULL,
	`kana` text NOT NULL,
	`zip` text NOT NULL,
	`prefecture` text NOT NULL,
	`city` text NOT NULL,
	`address1` text NOT NULL,
	`tel` text NOT NULL,
	`dateOfBirth` text,
	`gender` text,
	`status` text DEFAULT 'ACTIVE' NOT NULL,
	`changeToEmail` text,
	`cancelScheduledDate` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `UserAccount_userId_unique` ON `UserAccount` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `UserAccount_changeToEmail_unique` ON `UserAccount` (`changeToEmail`);--> statement-breakpoint
CREATE INDEX `userAccountUserIdIdx` ON `UserAccount` (`userId`);--> statement-breakpoint
CREATE INDEX `userAccountNameIdx` ON `UserAccount` (`name`);--> statement-breakpoint
CREATE INDEX `userAccountKanaIdx` ON `UserAccount` (`kana`);--> statement-breakpoint
CREATE INDEX `userAccountDeleteScheduledDateIdx` ON `UserAccount` (`cancelScheduledDate`,`status`);--> statement-breakpoint
CREATE TABLE `UserChildren` (
	`userPersonalizationId` text NOT NULL,
	`dateOfBirth` text NOT NULL,
	`gender` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userPersonalizationId`) REFERENCES `UserPersonalization`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `userChildrenUserPersonalizationIdIdx` ON `UserChildren` (`userPersonalizationId`);--> statement-breakpoint
CREATE TABLE `UserPersonalization` (
	`userAccountId` text NOT NULL,
	`providerArea` text,
	`married` integer,
	`hasChildren` integer,
	`numberOfChildren` integer,
	`interestedGenres` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userAccountId`) REFERENCES `UserAccount`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `UserPersonalization_userAccountId_unique` ON `UserPersonalization` (`userAccountId`);--> statement-breakpoint
CREATE INDEX `userPersonalizationUserAccountIdIdx` ON `UserPersonalization` (`userAccountId`);