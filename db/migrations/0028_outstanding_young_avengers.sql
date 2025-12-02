ALTER TABLE `PaymentTransaction` ADD `timeoutAt` integer;--> statement-breakpoint
ALTER TABLE `Payment` DROP COLUMN `timeout`;