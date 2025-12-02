ALTER TABLE `PointReward` ADD `providerDivisionId` text REFERENCES ProviderDivision(id);--> statement-breakpoint
ALTER TABLE `PointReward` ADD `merchantStoreId` text REFERENCES MerchantStore(id);--> statement-breakpoint
ALTER TABLE `PointReward` ADD `applicationStatus` text;--> statement-breakpoint
ALTER TABLE `PointReward` ADD `createdByMerchantId` text REFERENCES Merchant(id);--> statement-breakpoint
ALTER TABLE `PointReward` DROP COLUMN `productIssuerName`;