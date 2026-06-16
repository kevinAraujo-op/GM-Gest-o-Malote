CREATE TABLE `attachments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`fileUrl` varchar(500) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileType` varchar(50),
	`fileSize` int,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `attachments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(100) NOT NULL,
	`entityType` varchar(50) NOT NULL,
	`entityId` int,
	`changes` json,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `deliveries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`driverId` int NOT NULL,
	`deliveredAt` datetime,
	`recipientName` varchar(255) NOT NULL,
	`recipientEmail` varchar(320),
	`location` varchar(255),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`signatureUrl` varchar(500),
	`photoUrl` varchar(500),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `deliveries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `incidents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`incidentType` enum('delay','damage','lost','wrong_recipient','address_issue','other') NOT NULL,
	`description` text NOT NULL,
	`severity` enum('low','medium','high') DEFAULT 'medium',
	`reportedBy` int NOT NULL,
	`resolvedAt` datetime,
	`resolution` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `incidents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`shipmentId` int,
	`type` enum('shipment_created','pickup_scheduled','pickup_confirmed','in_transit','delivery_arrived','delivery_completed','sla_warning','sla_overdue','incident_reported','return_registered') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`readAt` datetime,
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pickups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`driverId` int NOT NULL,
	`scheduledAt` datetime,
	`pickedUpAt` datetime,
	`location` varchar(255),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`photoUrl` varchar(500),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pickups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shipment_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`code` varchar(50) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shipment_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `shipment_categories_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `shipment_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`eventType` enum('created','pickup_scheduled','pickup_confirmed','in_transit','temporary_storage','delivery_route','delivered','delayed','returned','cancelled','lost','incident','status_changed') NOT NULL,
	`status` varchar(50) NOT NULL,
	`userId` int NOT NULL,
	`location` varchar(255),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`description` text,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shipment_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shipments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentNumber` varchar(50) NOT NULL,
	`qrCode` varchar(255) NOT NULL,
	`status` enum('solicitacao_criada','aguardando_coleta','coleta_programada','coletado','em_transito','em_armazenamento','em_rota_entrega','entregue','atrasado','devolvido','cancelado','extraviado','ocorrencia_registrada') NOT NULL DEFAULT 'solicitacao_criada',
	`requesterId` int NOT NULL,
	`requesterName` varchar(255) NOT NULL,
	`requesterDepartment` varchar(100),
	`recipientName` varchar(255) NOT NULL,
	`recipientEmail` varchar(320),
	`recipientPhone` varchar(20),
	`originUnitId` int NOT NULL,
	`destinationUnitId` int NOT NULL,
	`categoryId` int NOT NULL,
	`description` longtext NOT NULL,
	`priority` enum('normal','urgente','critica') NOT NULL DEFAULT 'normal',
	`quantity` int NOT NULL,
	`weight` decimal(10,2),
	`dimensions` varchar(100),
	`observations` text,
	`slaRuleId` int,
	`slaDeadline` datetime,
	`slaStatus` enum('on_track','at_risk','overdue') DEFAULT 'on_track',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`collectedAt` datetime,
	`deliveredAt` datetime,
	CONSTRAINT `shipments_id` PRIMARY KEY(`id`),
	CONSTRAINT `shipments_shipmentNumber_unique` UNIQUE(`shipmentNumber`),
	CONSTRAINT `shipments_qrCode_unique` UNIQUE(`qrCode`)
);
--> statement-breakpoint
CREATE TABLE `sla_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`originUnitId` int,
	`destinationUnitId` int,
	`priority` enum('normal','urgente','critica') NOT NULL,
	`slaHours` int NOT NULL,
	`description` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sla_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `temporary_storage` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipmentId` int NOT NULL,
	`unitId` int NOT NULL,
	`enteredAt` datetime NOT NULL,
	`exitedAt` datetime,
	`position` varchar(100),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `temporary_storage_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `units` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`code` varchar(50) NOT NULL,
	`address` text,
	`city` varchar(100),
	`state` varchar(2),
	`zipCode` varchar(10),
	`phone` varchar(20),
	`email` varchar(320),
	`isActive` boolean NOT NULL DEFAULT true,
	`region` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `units_id` PRIMARY KEY(`id`),
	CONSTRAINT `units_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','solicitante','motorista','destinatario') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `unitId` int;--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` boolean DEFAULT true NOT NULL;