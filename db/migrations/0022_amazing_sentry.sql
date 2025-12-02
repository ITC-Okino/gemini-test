CREATE TABLE `PaymentTransactionErrorHandling` (
	`paymentTransactionId` text NOT NULL,
	`manualConfirmed` integer,
	`manualConfirmedAt` integer,
	`manualConfirmedMemo` text,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`paymentTransactionId`) REFERENCES `PaymentTransaction`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `paymentTransactionErrorHandlingTransactionIdIdx` ON `PaymentTransactionErrorHandling` (`paymentTransactionId`);--> statement-breakpoint
ALTER TABLE `PaymentTransaction` ADD `timeoutAt` integer;--> statement-breakpoint
CREATE INDEX `paymentTransactionOrderNoIdx` ON `PaymentTransaction` (`orderNo`);--> statement-breakpoint
CREATE INDEX `paymentTransactionCardNoIdx` ON `PaymentTransaction` (`cardNo`);--> statement-breakpoint
CREATE INDEX `paymentTransactionTranNoIdx` ON `PaymentTransaction` (`tranNo`);--> statement-breakpoint
CREATE INDEX `paymentTransactionTranNo2Idx` ON `PaymentTransaction` (`tranNo2`);--> statement-breakpoint
CREATE INDEX `paymentTransactionTranAtIdx` ON `PaymentTransaction` (`tranAt`);