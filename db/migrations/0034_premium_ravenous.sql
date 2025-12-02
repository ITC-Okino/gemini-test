ALTER TABLE `PaymentTransaction` ADD `providerMemberId` text REFERENCES ProviderMember(id);--> statement-breakpoint
ALTER TABLE `Payment` ADD `providerMemberId` text REFERENCES ProviderMember(id);