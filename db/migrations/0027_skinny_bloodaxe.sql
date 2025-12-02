ALTER TABLE `PointReward` ADD `merchantId` text REFERENCES Merchant(id);--> statement-breakpoint
CREATE INDEX `pointRewardMerchantIdIdx` ON `PointReward` (`merchantId`);