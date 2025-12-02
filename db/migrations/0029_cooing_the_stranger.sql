CREATE TABLE `PaymentSettlement` (
	`paymentTransactionId` text NOT NULL,
	`chargeAmount` integer DEFAULT 0 NOT NULL,
	`chargeFee` integer DEFAULT 0 NOT NULL,
	`chargeFeeConsumptionTax` integer DEFAULT 0 NOT NULL,
	`chargeCancelAmount` integer DEFAULT 0 NOT NULL,
	`chargeCancelFee` integer DEFAULT 0 NOT NULL,
	`chargeCancelFeeConsumptionTax` integer DEFAULT 0 NOT NULL,
	`paymentAmount` integer DEFAULT 0 NOT NULL,
	`paymentFee` integer DEFAULT 0 NOT NULL,
	`paymentFeeConsumptionTax` integer DEFAULT 0 NOT NULL,
	`paymentCancelAmount` integer DEFAULT 0 NOT NULL,
	`paymentCancelFee` integer DEFAULT 0 NOT NULL,
	`paymentCancelFeeConsumptionTax` integer DEFAULT 0 NOT NULL,
	`pointPaymentAmount` integer DEFAULT 0 NOT NULL,
	`pointPaymentFee` integer DEFAULT 0 NOT NULL,
	`pointPaymentCancelAmount` integer DEFAULT 0 NOT NULL,
	`pointPaymentCancelFee` integer DEFAULT 0 NOT NULL,
	`id` text PRIMARY KEY NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`paymentTransactionId`) REFERENCES `PaymentTransaction`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `PaymentSettlement_paymentTransactionId_unique` ON `PaymentSettlement` (`paymentTransactionId`);--> statement-breakpoint
CREATE INDEX `paymentSettlementPaymentTransactionIdIdx` ON `PaymentSettlement` (`paymentTransactionId`);