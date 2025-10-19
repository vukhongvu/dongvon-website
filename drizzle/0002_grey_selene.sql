ALTER TABLE `borrower_profiles` ADD `rejectedReason` text;--> statement-breakpoint
ALTER TABLE `borrower_profiles` ADD `adminNotes` text;--> statement-breakpoint
ALTER TABLE `borrower_profiles` ADD `reviewedBy` varchar(64);--> statement-breakpoint
ALTER TABLE `borrower_profiles` ADD `reviewedAt` datetime;--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD `status` enum('draft','pending','approved','rejected') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD `rejectedReason` text;--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD `adminNotes` text;--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD `reviewedBy` varchar(64);--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD `reviewedAt` datetime;--> statement-breakpoint
ALTER TABLE `borrower_profiles` ADD CONSTRAINT `borrower_profiles_reviewedBy_users_id_fk` FOREIGN KEY (`reviewedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD CONSTRAINT `investor_profiles_reviewedBy_users_id_fk` FOREIGN KEY (`reviewedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;