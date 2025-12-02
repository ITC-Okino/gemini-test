DROP INDEX `Payment_pointRewardShipmentId_unique`;--> statement-breakpoint
DROP INDEX `Payment_pointRewardUsageId_unique`;--> statement-breakpoint
DROP INDEX `Payment_pointRewardDonationId_unique`;--> statement-breakpoint
ALTER TABLE `PaymentPeriodicMerchantSettlements` ADD `issueNumber` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `PaymentPeriodicMerchantSettlements_issueNumber_unique` ON `PaymentPeriodicMerchantSettlements` (`issueNumber`);--> statement-breakpoint
ALTER TABLE `PaymentTransaction` ADD `merchantCouponUsageId` text REFERENCES MerchantCouponUsage(id);--> statement-breakpoint
CREATE INDEX `paymentTransactionMerchantCouponUsageIdIdx` ON `PaymentTransaction` (`merchantCouponUsageId`);