DROP TABLE `MerchantCouponStore`;--> statement-breakpoint
ALTER TABLE `MerchantCouponUsage` ADD `merchantStoreName` text;--> statement-breakpoint
ALTER TABLE `MerchantCouponUsage` ADD `discountAmount` integer;--> statement-breakpoint
ALTER TABLE `MerchantCoupon` ADD `merchantStoreId` text REFERENCES MerchantStore(id);