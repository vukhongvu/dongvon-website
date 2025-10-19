CREATE TABLE `conversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user1Id` varchar(64) NOT NULL,
	`user2Id` varchar(64) NOT NULL,
	`lastMessageAt` datetime NOT NULL,
	`createdAt` datetime NOT NULL,
	CONSTRAINT `conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `messages` DROP FOREIGN KEY `messages_receiverId_users_id_fk`;
--> statement-breakpoint
DROP INDEX `receiverIdIdx` ON `messages`;--> statement-breakpoint
ALTER TABLE `messages` ADD `conversationId` int NOT NULL;--> statement-breakpoint
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_user1Id_users_id_fk` FOREIGN KEY (`user1Id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_user2Id_users_id_fk` FOREIGN KEY (`user2Id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `user1IdIdx` ON `conversations` (`user1Id`);--> statement-breakpoint
CREATE INDEX `user2IdIdx` ON `conversations` (`user2Id`);--> statement-breakpoint
ALTER TABLE `messages` ADD CONSTRAINT `messages_conversationId_conversations_id_fk` FOREIGN KEY (`conversationId`) REFERENCES `conversations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `conversationIdIdx` ON `messages` (`conversationId`);--> statement-breakpoint
ALTER TABLE `messages` DROP COLUMN `receiverId`;