CREATE TABLE `PaymentErrorHandling` (
	`paymentId` text NOT NULL,
	`manualConfirmed` integer,
	`manualConfirmedAt` integer,
	`manualConfirmedMemo` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`paymentId`) REFERENCES `Payment`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `paymentErrorHandlingPaymentIdIdx` ON `PaymentErrorHandling` (`paymentId`);--> statement-breakpoint
DROP TABLE `PaymentTransactionErrorHandling`;--> statement-breakpoint
ALTER TABLE `Payment` ADD `timeout` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `Payment` ADD `timeoutAt` integer;--> statement-breakpoint
ALTER TABLE `PaymentTransaction` DROP COLUMN `timeout`;--> statement-breakpoint
ALTER TABLE `PaymentTransaction` DROP COLUMN `timeoutAt`;