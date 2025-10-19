CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` varchar(64) NOT NULL,
	`action` varchar(100) NOT NULL,
	`targetId` varchar(64),
	`ipAddress` varchar(45),
	`userAgent` text,
	`metadata` text,
	`createdAt` datetime NOT NULL,
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `borrower_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` varchar(64) NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`address` text NOT NULL,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`requestedAmount` bigint NOT NULL,
	`description` text,
	`collateralPhotos` text,
	`status` enum('draft','pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`kycDocuments` text,
	`verified` boolean NOT NULL DEFAULT false,
	`createdAt` datetime NOT NULL,
	`updatedAt` datetime NOT NULL,
	CONSTRAINT `borrower_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `contact_access` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requesterId` varchar(64) NOT NULL,
	`targetId` varchar(64) NOT NULL,
	`paymentId` int NOT NULL,
	`expiresAt` datetime,
	`createdAt` datetime NOT NULL,
	CONSTRAINT `contact_access_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `investor_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` varchar(64) NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`address` text NOT NULL,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`maxLoanAmount` bigint NOT NULL,
	`preferredRadiusKm` int NOT NULL DEFAULT 10,
	`kycDocuments` text,
	`verified` boolean NOT NULL DEFAULT false,
	`createdAt` datetime NOT NULL,
	`updatedAt` datetime NOT NULL,
	CONSTRAINT `investor_profiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`senderId` varchar(64) NOT NULL,
	`receiverId` varchar(64) NOT NULL,
	`content` text NOT NULL,
	`read` boolean NOT NULL DEFAULT false,
	`createdAt` datetime NOT NULL,
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` varchar(64) NOT NULL,
	`type` enum('view_contact','package_weekly','package_monthly') NOT NULL,
	`amount` bigint NOT NULL,
	`provider` varchar(50),
	`providerTxnId` varchar(255),
	`status` enum('pending','completed','failed','refunded') NOT NULL DEFAULT 'pending',
	`createdAt` datetime NOT NULL,
	`completedAt` datetime,
	CONSTRAINT `payments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','borrower','investor') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `createdAt` datetime NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `lastSignedIn` datetime NOT NULL;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `borrower_profiles` ADD CONSTRAINT `borrower_profiles_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contact_access` ADD CONSTRAINT `contact_access_requesterId_users_id_fk` FOREIGN KEY (`requesterId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contact_access` ADD CONSTRAINT `contact_access_targetId_users_id_fk` FOREIGN KEY (`targetId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `contact_access` ADD CONSTRAINT `contact_access_paymentId_payments_id_fk` FOREIGN KEY (`paymentId`) REFERENCES `payments`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `investor_profiles` ADD CONSTRAINT `investor_profiles_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `messages` ADD CONSTRAINT `messages_senderId_users_id_fk` FOREIGN KEY (`senderId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `messages` ADD CONSTRAINT `messages_receiverId_users_id_fk` FOREIGN KEY (`receiverId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `audit_logs` (`userId`);--> statement-breakpoint
CREATE INDEX `actionIdx` ON `audit_logs` (`action`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `borrower_profiles` (`userId`);--> statement-breakpoint
CREATE INDEX `statusIdx` ON `borrower_profiles` (`status`);--> statement-breakpoint
CREATE INDEX `latLngIdx` ON `borrower_profiles` (`latitude`,`longitude`);--> statement-breakpoint
CREATE INDEX `requesterIdIdx` ON `contact_access` (`requesterId`);--> statement-breakpoint
CREATE INDEX `targetIdIdx` ON `contact_access` (`targetId`);--> statement-breakpoint
CREATE INDEX `paymentIdIdx` ON `contact_access` (`paymentId`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `investor_profiles` (`userId`);--> statement-breakpoint
CREATE INDEX `latLngIdx` ON `investor_profiles` (`latitude`,`longitude`);--> statement-breakpoint
CREATE INDEX `senderIdIdx` ON `messages` (`senderId`);--> statement-breakpoint
CREATE INDEX `receiverIdIdx` ON `messages` (`receiverId`);--> statement-breakpoint
CREATE INDEX `userIdIdx` ON `payments` (`userId`);--> statement-breakpoint
CREATE INDEX `statusIdx` ON `payments` (`status`);