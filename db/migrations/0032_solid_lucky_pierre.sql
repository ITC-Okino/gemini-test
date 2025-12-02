DROP TABLE `PaymentDailySettlement`;--> statement-breakpoint
DROP TABLE `PaymentPeriodicSettlements`;--> statement-breakpoint
ALTER TABLE `PaymentPeriodicMerchantSettlements` DROP COLUMN `settlementDate`;--> statement-breakpoint
ALTER TABLE `PaymentPeriodicMerchantStoreSettlements` DROP COLUMN `settlementDate`;--> statement-breakpoint
ALTER TABLE `PaymentPeriodicMerchantStoreSettlements` DROP COLUMN `prevPeriodCarryoverAmount`;--> statement-breakpoint
ALTER TABLE `PaymentPeriodicMerchantStoreSettlements` DROP COLUMN `nextPeriodCarryoverAmount`;