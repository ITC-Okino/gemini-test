CREATE TABLE `ContentsInformation` (
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`status` text DEFAULT 'INACTIVE' NOT NULL,
	`displayTarget` text DEFAULT 'ALL' NOT NULL,
	`memberAgeMin` integer,
	`memberAgeMax` integer,
	`married` integer,
	`hasChildren` integer,
	`childGender` text DEFAULT 'UNSPECIFIED',
	`childAgeMin` integer,
	`childAgeMax` integer,
	`residenceArea` text,
	`interestedGenres` text,
	`priorityPeriod` integer DEFAULT 0 NOT NULL,
	`priorityStartAt` integer,
	`priorityEndAt` integer,
	`displayStartAt` integer,
	`displayEndAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsInformation_slug_unique` ON `ContentsInformation` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsInformationTitleIdx` ON `ContentsInformation` (`title`);--> statement-breakpoint
CREATE INDEX `contentsInformationSlugIdx` ON `ContentsInformation` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsInformationResidenceAreaCreatedAtIdx` ON `ContentsInformation` (`residenceArea`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsInformationInterestedGenresCreatedAtIdx` ON `ContentsInformation` (`interestedGenres`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsInformationStatusCreatedAtIdx` ON `ContentsInformation` (`status`,`createdAt`);--> statement-breakpoint
CREATE TABLE `ContentsInformationBody` (
	`informationId` text NOT NULL,
	`content` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`informationId`) REFERENCES `ContentsInformation`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `contentsInformationBodyInformationIdIdx` ON `ContentsInformationBody` (`informationId`);--> statement-breakpoint
CREATE TABLE `ContentsLocal` (
	`title` text NOT NULL,
	`description` text NOT NULL,
	`slug` text NOT NULL,
	`imageUrl` text NOT NULL,
	`status` text DEFAULT 'INACTIVE' NOT NULL,
	`displayTarget` text DEFAULT 'ALL' NOT NULL,
	`memberAgeMin` integer,
	`memberAgeMax` integer,
	`married` integer,
	`hasChildren` integer,
	`childGender` text DEFAULT 'UNSPECIFIED',
	`childAgeMin` integer,
	`childAgeMax` integer,
	`residenceArea` text,
	`interestedGenres` text,
	`priorityPeriod` integer DEFAULT 0 NOT NULL,
	`priorityStartAt` integer,
	`priorityEndAt` integer,
	`displayStartAt` integer,
	`displayEndAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsLocal_slug_unique` ON `ContentsLocal` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsLocalTitleIdx` ON `ContentsLocal` (`title`);--> statement-breakpoint
CREATE INDEX `contentsLocalSlugIdx` ON `ContentsLocal` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsLocalResidenceAreaCreatedAtIdx` ON `ContentsLocal` (`residenceArea`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsLocalInterestedGenresCreatedAtIdx` ON `ContentsLocal` (`interestedGenres`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsLocalStatusCreatedAtIdx` ON `ContentsLocal` (`status`,`createdAt`);--> statement-breakpoint
CREATE TABLE `ContentsLocalBody` (
	`localId` text NOT NULL,
	`content` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`localId`) REFERENCES `ContentsLocal`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `contentsLocalBodyLocalIdIdx` ON `ContentsLocalBody` (`localId`);--> statement-breakpoint
CREATE TABLE `ContentsLocalToCategory` (
	`localId` text NOT NULL,
	`categoryId` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`localId`) REFERENCES `ContentsLocal`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`categoryId`) REFERENCES `ContentsLocalCategory`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `contentsLocalToCategoryLocalIdIdx` ON `ContentsLocalToCategory` (`localId`);--> statement-breakpoint
CREATE INDEX `contentsLocalToCategoryCategoryIdIdx` ON `ContentsLocalToCategory` (`categoryId`);--> statement-breakpoint
CREATE INDEX `contentsLocalToCategoryLocalCategoryIdx` ON `ContentsLocalToCategory` (`localId`,`categoryId`);--> statement-breakpoint
CREATE TABLE `ContentsProcess` (
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`linkUrl` text,
	`frequentlyUsed` integer,
	`iconUrl` text NOT NULL,
	`status` text DEFAULT 'INACTIVE' NOT NULL,
	`displayTarget` text DEFAULT 'ALL' NOT NULL,
	`memberAgeMin` integer,
	`memberAgeMax` integer,
	`married` integer,
	`hasChildren` integer,
	`childGender` text DEFAULT 'UNSPECIFIED',
	`childAgeMin` integer,
	`childAgeMax` integer,
	`residenceArea` text,
	`interestedGenres` text,
	`priorityPeriod` integer DEFAULT 0 NOT NULL,
	`priorityStartAt` integer,
	`priorityEndAt` integer,
	`displayStartAt` integer,
	`displayEndAt` integer,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsProcess_slug_unique` ON `ContentsProcess` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsProcessTitleIdx` ON `ContentsProcess` (`title`);--> statement-breakpoint
CREATE INDEX `contentsProcessSlugIdx` ON `ContentsProcess` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsProcessIconUrlIdx` ON `ContentsProcess` (`iconUrl`);--> statement-breakpoint
CREATE INDEX `contentsProcessResidenceAreaCreatedAtIdx` ON `ContentsProcess` (`residenceArea`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsProcessInterestedGenresCreatedAtIdx` ON `ContentsProcess` (`interestedGenres`,`createdAt`);--> statement-breakpoint
CREATE INDEX `contentsProcessStatusCreatedAtIdx` ON `ContentsProcess` (`status`,`createdAt`);--> statement-breakpoint
CREATE TABLE `ContentsProcessBody` (
	`processId` text NOT NULL,
	`content` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`processId`) REFERENCES `ContentsProcess`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `contentsProcessBodyProcessIdIdx` ON `ContentsProcessBody` (`processId`);--> statement-breakpoint
CREATE TABLE `ContentsProcessToCategory` (
	`processId` text NOT NULL,
	`categoryId` text NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`processId`) REFERENCES `ContentsProcess`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`categoryId`) REFERENCES `ContentsProcessCategory`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `contentsProcessToCategoryProcessIdIdx` ON `ContentsProcessToCategory` (`processId`);--> statement-breakpoint
CREATE INDEX `contentsProcessToCategoryCategoryIdIdx` ON `ContentsProcessToCategory` (`categoryId`);--> statement-breakpoint
CREATE INDEX `contentsProcessToCategoryProcessCategoryIdx` ON `ContentsProcessToCategory` (`processId`,`categoryId`);--> statement-breakpoint
DROP INDEX `contentsProcessCategoryMemberAgeIdx`;--> statement-breakpoint
DROP INDEX `contentsProcessCategoryMarriedIdx`;--> statement-breakpoint
DROP INDEX `contentsProcessCategoryHasChildrenIdx`;--> statement-breakpoint
DROP INDEX `contentsProcessCategoryChildGenderIdx`;--> statement-breakpoint
DROP INDEX `contentsProcessCategoryChildAgeIdx`;--> statement-breakpoint
DROP INDEX `contentsProcessCategoryResidenceAreaIdx`;--> statement-breakpoint
DROP INDEX `contentsProcessCategoryInterestedGenresIdx`;--> statement-breakpoint
DROP INDEX "accountUserIdIdx";--> statement-breakpoint
DROP INDEX "sessionUserIdIdx";--> statement-breakpoint
DROP INDEX "Users_email_unique";--> statement-breakpoint
DROP INDEX "emailIdx";--> statement-breakpoint
DROP INDEX "ContentsInformation_slug_unique";--> statement-breakpoint
DROP INDEX "contentsInformationTitleIdx";--> statement-breakpoint
DROP INDEX "contentsInformationSlugIdx";--> statement-breakpoint
DROP INDEX "contentsInformationResidenceAreaCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsInformationInterestedGenresCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsInformationStatusCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsInformationBodyInformationIdIdx";--> statement-breakpoint
DROP INDEX "ContentsLocal_slug_unique";--> statement-breakpoint
DROP INDEX "contentsLocalTitleIdx";--> statement-breakpoint
DROP INDEX "contentsLocalSlugIdx";--> statement-breakpoint
DROP INDEX "contentsLocalResidenceAreaCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsLocalInterestedGenresCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsLocalStatusCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsLocalBodyLocalIdIdx";--> statement-breakpoint
DROP INDEX "ContentsLocalCategory_name_unique";--> statement-breakpoint
DROP INDEX "ContentsLocalCategory_slug_unique";--> statement-breakpoint
DROP INDEX "contentsLocalCategoryNameIdx";--> statement-breakpoint
DROP INDEX "contentsLocalCategorySlugIdx";--> statement-breakpoint
DROP INDEX "contentsLocalCategoryDisplayOrderIdx";--> statement-breakpoint
DROP INDEX "contentsLocalToCategoryLocalIdIdx";--> statement-breakpoint
DROP INDEX "contentsLocalToCategoryCategoryIdIdx";--> statement-breakpoint
DROP INDEX "contentsLocalToCategoryLocalCategoryIdx";--> statement-breakpoint
DROP INDEX "ContentsProcess_slug_unique";--> statement-breakpoint
DROP INDEX "contentsProcessTitleIdx";--> statement-breakpoint
DROP INDEX "contentsProcessSlugIdx";--> statement-breakpoint
DROP INDEX "contentsProcessIconUrlIdx";--> statement-breakpoint
DROP INDEX "contentsProcessResidenceAreaCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsProcessInterestedGenresCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsProcessStatusCreatedAtIdx";--> statement-breakpoint
DROP INDEX "contentsProcessBodyProcessIdIdx";--> statement-breakpoint
DROP INDEX "ContentsProcessCategory_name_unique";--> statement-breakpoint
DROP INDEX "contentsProcessCategoryNameIdx";--> statement-breakpoint
DROP INDEX "contentsProcessCategoryDisplayOrderIdx";--> statement-breakpoint
DROP INDEX "contentsProcessCategoryDisplayTargetIdx";--> statement-breakpoint
DROP INDEX "contentsProcessToCategoryProcessIdIdx";--> statement-breakpoint
DROP INDEX "contentsProcessToCategoryCategoryIdIdx";--> statement-breakpoint
DROP INDEX "contentsProcessToCategoryProcessCategoryIdx";--> statement-breakpoint
DROP INDEX "MerchantMember_userId_unique";--> statement-breakpoint
DROP INDEX "merchantMemberIdIdx";--> statement-breakpoint
DROP INDEX "merchantIdIdx";--> statement-breakpoint
DROP INDEX "merchantStoreMemberUnique";--> statement-breakpoint
DROP INDEX "merchantStoreIdIdx";--> statement-breakpoint
DROP INDEX "storeUserIdIdx";--> statement-breakpoint
DROP INDEX "MerchantStore_terminalId_unique";--> statement-breakpoint
DROP INDEX "merchantStoreMerchantIdIdx";--> statement-breakpoint
DROP INDEX "merchantStoreNameIdx";--> statement-breakpoint
DROP INDEX "merchantStoreGenreIdx";--> statement-breakpoint
DROP INDEX "merchantStoreTerminalIdIdx";--> statement-breakpoint
DROP INDEX "merchantStoreCreatedAtIdx";--> statement-breakpoint
DROP INDEX "Merchant_customId_unique";--> statement-breakpoint
DROP INDEX "customIdIdx";--> statement-breakpoint
DROP INDEX "nameIdx";--> statement-breakpoint
DROP INDEX "bankAccountIdIdx";--> statement-breakpoint
DROP INDEX "paymentOrderTokenPaymentOrderIdIdx";--> statement-breakpoint
DROP INDEX "paymentOrderUserAccountIdIdx";--> statement-breakpoint
DROP INDEX "PaymentTransaction_referencePaymentTransactionId_unique";--> statement-breakpoint
DROP INDEX "paymentTransactionPaymentIdTypeIdx";--> statement-breakpoint
DROP INDEX "paymentTransactionStatusIdx";--> statement-breakpoint
DROP INDEX "paymentTransactionProviderTerminalIdIdx";--> statement-breakpoint
DROP INDEX "paymentTransactionMerchantIdIdx";--> statement-breakpoint
DROP INDEX "paymentTransactionMerchantStoreIdIdx";--> statement-breakpoint
DROP INDEX "paymentTransactionMerchantStoreTerminalIdIdx";--> statement-breakpoint
DROP INDEX "paymentTransactionUserAccountIdIdx";--> statement-breakpoint
DROP INDEX "Payment_referencePaymentId_unique";--> statement-breakpoint
DROP INDEX "Payment_paymentOrderId_unique";--> statement-breakpoint
DROP INDEX "Payment_paymentOrderTokenId_unique";--> statement-breakpoint
DROP INDEX "Payment_pointEventLocationId_unique";--> statement-breakpoint
DROP INDEX "Payment_pointRewardShipmentId_unique";--> statement-breakpoint
DROP INDEX "Payment_pointRewardUsageId_unique";--> statement-breakpoint
DROP INDEX "paymentUserAccountIdIdx";--> statement-breakpoint
DROP INDEX "paymentOrderIdIdx";--> statement-breakpoint
DROP INDEX "paymentOrderTokenIdIdx";--> statement-breakpoint
DROP INDEX "paymentTranAtIdx";--> statement-breakpoint
DROP INDEX "paymentMerchantIdIdx";--> statement-breakpoint
DROP INDEX "paymentMerchantStoreIdIdx";--> statement-breakpoint
DROP INDEX "paymentPointEventIdIdx";--> statement-breakpoint
DROP INDEX "paymentPointEventLocationIdIdx";--> statement-breakpoint
DROP INDEX "paymentPointRewardIdIdx";--> statement-breakpoint
DROP INDEX "paymentPointRewardShipmentIdIdx";--> statement-breakpoint
DROP INDEX "paymentPointRewardUsageIdIdx";--> statement-breakpoint
DROP INDEX "PointCategory_name_unique";--> statement-breakpoint
DROP INDEX "pointCategoryNameIdx";--> statement-breakpoint
DROP INDEX "pointCategoryDisplayOrderIdx";--> statement-breakpoint
DROP INDEX "pointEventLocationPointEventIdIdx";--> statement-breakpoint
DROP INDEX "pointEventNameIdx";--> statement-breakpoint
DROP INDEX "pointEventValidFromIdx";--> statement-breakpoint
DROP INDEX "pointEventValidToIdx";--> statement-breakpoint
DROP INDEX "pointEventPointCategoryIdIdx";--> statement-breakpoint
DROP INDEX "pointRewardShipmentShippedIdx";--> statement-breakpoint
DROP INDEX "pointRewardUsageUsedIdx";--> statement-breakpoint
DROP INDEX "pointRewardNameIdx";--> statement-breakpoint
DROP INDEX "pointRewardCategoryIdx";--> statement-breakpoint
DROP INDEX "pointRewardRewardEndAtIdx";--> statement-breakpoint
DROP INDEX "pointRewardValidUntilIdx";--> statement-breakpoint
DROP INDEX "operationIdStartCardNoUnique";--> statement-breakpoint
DROP INDEX "uploadedAtIdx";--> statement-breakpoint
DROP INDEX "uploadedByIdIdx";--> statement-breakpoint
DROP INDEX "operationIdIdx";--> statement-breakpoint
DROP INDEX "digitalGiftIdIdx";--> statement-breakpoint
DROP INDEX "ProviderCardStock_cardNo_unique";--> statement-breakpoint
DROP INDEX "activatedDeletedInvalidIdx";--> statement-breakpoint
DROP INDEX "activatedDeletedInvalidCardNoIdx";--> statement-breakpoint
DROP INDEX "ProviderMember_userId_unique";--> statement-breakpoint
DROP INDEX "userUniqueIdx";--> statement-breakpoint
DROP INDEX "providerMemberIdIdx";--> statement-breakpoint
DROP INDEX "UserAccountCard_userAccountId_unique";--> statement-breakpoint
DROP INDEX "userAccountCardUserAccountIdIdx";--> statement-breakpoint
DROP INDEX "UserAccount_userId_unique";--> statement-breakpoint
DROP INDEX "UserAccount_changeToEmail_unique";--> statement-breakpoint
DROP INDEX "userAccountUserIdIdx";--> statement-breakpoint
DROP INDEX "userAccountNameIdx";--> statement-breakpoint
DROP INDEX "userAccountKanaIdx";--> statement-breakpoint
DROP INDEX "userAccountDeleteScheduledDateIdx";--> statement-breakpoint
DROP INDEX "userChildrenUserPersonalizationIdIdx";--> statement-breakpoint
DROP INDEX "UserPersonalization_userAccountId_unique";--> statement-breakpoint
DROP INDEX "userPersonalizationUserAccountIdIdx";--> statement-breakpoint
ALTER TABLE `ContentsLocalCategory` ALTER COLUMN "image" TO "image" text NOT NULL;--> statement-breakpoint
CREATE INDEX `accountUserIdIdx` ON `Accounts` (`userId`);--> statement-breakpoint
CREATE INDEX `sessionUserIdIdx` ON `Sessions` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `Users_email_unique` ON `Users` (`email`);--> statement-breakpoint
CREATE INDEX `emailIdx` ON `Users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsLocalCategory_name_unique` ON `ContentsLocalCategory` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsLocalCategory_slug_unique` ON `ContentsLocalCategory` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsLocalCategoryNameIdx` ON `ContentsLocalCategory` (`name`);--> statement-breakpoint
CREATE INDEX `contentsLocalCategorySlugIdx` ON `ContentsLocalCategory` (`slug`);--> statement-breakpoint
CREATE INDEX `contentsLocalCategoryDisplayOrderIdx` ON `ContentsLocalCategory` (`displayOrder`);--> statement-breakpoint
CREATE UNIQUE INDEX `ContentsProcessCategory_name_unique` ON `ContentsProcessCategory` (`name`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryNameIdx` ON `ContentsProcessCategory` (`name`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryDisplayOrderIdx` ON `ContentsProcessCategory` (`displayOrder`);--> statement-breakpoint
CREATE INDEX `contentsProcessCategoryDisplayTargetIdx` ON `ContentsProcessCategory` (`displayTarget`);--> statement-breakpoint
CREATE UNIQUE INDEX `MerchantMember_userId_unique` ON `MerchantMember` (`userId`);--> statement-breakpoint
CREATE INDEX `merchantMemberIdIdx` ON `MerchantMember` (`userId`);--> statement-breakpoint
CREATE INDEX `merchantIdIdx` ON `MerchantMember` (`merchantId`);--> statement-breakpoint
CREATE UNIQUE INDEX `merchantStoreMemberUnique` ON `MerchantStoreMember` (`merchantStoreId`,`userId`);--> statement-breakpoint
CREATE INDEX `merchantStoreIdIdx` ON `MerchantStoreMember` (`merchantStoreId`);--> statement-breakpoint
CREATE INDEX `storeUserIdIdx` ON `MerchantStoreMember` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `MerchantStore_terminalId_unique` ON `MerchantStore` (`terminalId`);--> statement-breakpoint
CREATE INDEX `merchantStoreMerchantIdIdx` ON `MerchantStore` (`merchantId`);--> statement-breakpoint
CREATE INDEX `merchantStoreNameIdx` ON `MerchantStore` (`merchantId`,`name`);--> statement-breakpoint
CREATE INDEX `merchantStoreGenreIdx` ON `MerchantStore` (`merchantId`,`genre`);--> statement-breakpoint
CREATE INDEX `merchantStoreTerminalIdIdx` ON `MerchantStore` (`merchantId`,`terminalId`);--> statement-breakpoint
CREATE INDEX `merchantStoreCreatedAtIdx` ON `MerchantStore` (`merchantId`,`createdAt`);--> statement-breakpoint
CREATE UNIQUE INDEX `Merchant_customId_unique` ON `Merchant` (`customId`);--> statement-breakpoint
CREATE INDEX `customIdIdx` ON `Merchant` (`customId`);--> statement-breakpoint
CREATE INDEX `nameIdx` ON `Merchant` (`name`);--> statement-breakpoint
CREATE INDEX `bankAccountIdIdx` ON `Merchant` (`bankAccountId`);--> statement-breakpoint
CREATE INDEX `paymentOrderTokenPaymentOrderIdIdx` ON `PaymentOrderToken` (`paymentOrderId`);--> statement-breakpoint
CREATE INDEX `paymentOrderUserAccountIdIdx` ON `PaymentOrder` (`userAccountId`);--> statement-breakpoint
CREATE UNIQUE INDEX `PaymentTransaction_referencePaymentTransactionId_unique` ON `PaymentTransaction` (`referencePaymentTransactionId`);--> statement-breakpoint
CREATE UNIQUE INDEX `paymentTransactionPaymentIdTypeIdx` ON `PaymentTransaction` (`paymentId`,`type`);--> statement-breakpoint
CREATE INDEX `paymentTransactionStatusIdx` ON `PaymentTransaction` (`status`);--> statement-breakpoint
CREATE INDEX `paymentTransactionProviderTerminalIdIdx` ON `PaymentTransaction` (`providerTerminalId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantIdIdx` ON `PaymentTransaction` (`merchantId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantStoreIdIdx` ON `PaymentTransaction` (`merchantStoreId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantStoreTerminalIdIdx` ON `PaymentTransaction` (`merchantStoreTerminalId`);--> statement-breakpoint
CREATE INDEX `paymentTransactionUserAccountIdIdx` ON `PaymentTransaction` (`userAccountId`);--> statement-breakpoint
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
CREATE UNIQUE INDEX `PointCategory_name_unique` ON `PointCategory` (`name`);--> statement-breakpoint
CREATE INDEX `pointCategoryNameIdx` ON `PointCategory` (`name`);--> statement-breakpoint
CREATE INDEX `pointCategoryDisplayOrderIdx` ON `PointCategory` (`displayOrder`);--> statement-breakpoint
CREATE INDEX `pointEventLocationPointEventIdIdx` ON `PointEventLocation` (`pointEventId`);--> statement-breakpoint
CREATE INDEX `pointEventNameIdx` ON `PointEvent` (`name`);--> statement-breakpoint
CREATE INDEX `pointEventValidFromIdx` ON `PointEvent` (`validFrom`);--> statement-breakpoint
CREATE INDEX `pointEventValidToIdx` ON `PointEvent` (`validTo`);--> statement-breakpoint
CREATE INDEX `pointEventPointCategoryIdIdx` ON `PointEvent` (`pointCategoryId`);--> statement-breakpoint
CREATE INDEX `pointRewardShipmentShippedIdx` ON `PointRewardShipment` (`shipped`);--> statement-breakpoint
CREATE INDEX `pointRewardUsageUsedIdx` ON `PointRewardUsage` (`used`);--> statement-breakpoint
CREATE INDEX `pointRewardNameIdx` ON `PointReward` (`name`);--> statement-breakpoint
CREATE INDEX `pointRewardCategoryIdx` ON `PointReward` (`category`);--> statement-breakpoint
CREATE INDEX `pointRewardRewardEndAtIdx` ON `PointReward` (`rewardEndAt`);--> statement-breakpoint
CREATE INDEX `pointRewardValidUntilIdx` ON `PointReward` (`validUntil`);--> statement-breakpoint
CREATE UNIQUE INDEX `operationIdStartCardNoUnique` ON `ProviderCardStockUpload` (`operationId`,`startCardNo`);--> statement-breakpoint
CREATE INDEX `uploadedAtIdx` ON `ProviderCardStockUpload` (`uploadedAt`);--> statement-breakpoint
CREATE INDEX `uploadedByIdIdx` ON `ProviderCardStockUpload` (`uploadedById`);--> statement-breakpoint
CREATE INDEX `operationIdIdx` ON `ProviderCardStockUpload` (`operationId`);--> statement-breakpoint
CREATE INDEX `digitalGiftIdIdx` ON `ProviderCardStockUpload` (`digitalGiftId`);--> statement-breakpoint
CREATE UNIQUE INDEX `ProviderCardStock_cardNo_unique` ON `ProviderCardStock` (`cardNo`);--> statement-breakpoint
CREATE INDEX `activatedDeletedInvalidIdx` ON `ProviderCardStock` (`activated`,`deleted`,`invalid`);--> statement-breakpoint
CREATE INDEX `activatedDeletedInvalidCardNoIdx` ON `ProviderCardStock` (`activated`,`deleted`,`invalid`,`cardNo`);--> statement-breakpoint
CREATE UNIQUE INDEX `ProviderMember_userId_unique` ON `ProviderMember` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `userUniqueIdx` ON `ProviderMember` (`userId`);--> statement-breakpoint
CREATE INDEX `providerMemberIdIdx` ON `ProviderMember` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `UserAccountCard_userAccountId_unique` ON `UserAccountCard` (`userAccountId`);--> statement-breakpoint
CREATE INDEX `userAccountCardUserAccountIdIdx` ON `UserAccountCard` (`userAccountId`);--> statement-breakpoint
CREATE UNIQUE INDEX `UserAccount_userId_unique` ON `UserAccount` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `UserAccount_changeToEmail_unique` ON `UserAccount` (`changeToEmail`);--> statement-breakpoint
CREATE INDEX `userAccountUserIdIdx` ON `UserAccount` (`userId`);--> statement-breakpoint
CREATE INDEX `userAccountNameIdx` ON `UserAccount` (`name`);--> statement-breakpoint
CREATE INDEX `userAccountKanaIdx` ON `UserAccount` (`kana`);--> statement-breakpoint
CREATE INDEX `userAccountDeleteScheduledDateIdx` ON `UserAccount` (`cancelScheduledDate`,`status`);--> statement-breakpoint
CREATE INDEX `userChildrenUserPersonalizationIdIdx` ON `UserChildren` (`userPersonalizationId`);--> statement-breakpoint
CREATE UNIQUE INDEX `UserPersonalization_userAccountId_unique` ON `UserPersonalization` (`userAccountId`);--> statement-breakpoint
CREATE INDEX `userPersonalizationUserAccountIdIdx` ON `UserPersonalization` (`userAccountId`);