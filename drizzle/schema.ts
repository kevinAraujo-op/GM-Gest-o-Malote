import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  datetime,
  json,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow with role-based access control.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "solicitante", "motorista", "destinatario"]).default("user").notNull(),
  unitId: int("unitId"),
  phone: varchar("phone", { length: 20 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Units/Branches table for multi-unit support
 */
export const units = mysqlTable("units", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 2 }),
  zipCode: varchar("zipCode", { length: 10 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  isActive: boolean("isActive").default(true).notNull(),
  region: varchar("region", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Unit = typeof units.$inferSelect;
export type InsertUnit = typeof units.$inferInsert;

/**
 * Shipment categories
 */
export const shipmentCategories = mysqlTable("shipment_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  code: varchar("code", { length: 50 }).notNull().unique(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ShipmentCategory = typeof shipmentCategories.$inferSelect;
export type InsertShipmentCategory = typeof shipmentCategories.$inferInsert;

/**
 * SLA Rules configuration
 */
export const slaRules = mysqlTable("sla_rules", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  originUnitId: int("originUnitId"),
  destinationUnitId: int("destinationUnitId"),
  priority: mysqlEnum("priority", ["normal", "urgente", "critica"]).notNull(),
  slaHours: int("slaHours").notNull(),
  description: text("description"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SlaRule = typeof slaRules.$inferSelect;
export type InsertSlaRule = typeof slaRules.$inferInsert;

/**
 * Main Shipments table
 */
export const shipments = mysqlTable("shipments", {
  id: int("id").autoincrement().primaryKey(),
  shipmentNumber: varchar("shipmentNumber", { length: 50 }).notNull().unique(),
  qrCode: varchar("qrCode", { length: 255 }).notNull().unique(),
  status: mysqlEnum("status", [
    "solicitacao_criada",
    "aguardando_coleta",
    "coleta_programada",
    "coletado",
    "em_transito",
    "em_armazenamento",
    "em_rota_entrega",
    "entregue",
    "atrasado",
    "devolvido",
    "cancelado",
    "extraviado",
    "ocorrencia_registrada",
  ]).default("solicitacao_criada").notNull(),
  
  // Requester info
  requesterId: int("requesterId").notNull(),
  requesterName: varchar("requesterName", { length: 255 }).notNull(),
  requesterDepartment: varchar("requesterDepartment", { length: 100 }),
  
  // Recipient info
  recipientName: varchar("recipientName", { length: 255 }).notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }),
  recipientPhone: varchar("recipientPhone", { length: 20 }),
  
  // Origin and destination
  originUnitId: int("originUnitId").notNull(),
  destinationUnitId: int("destinationUnitId").notNull(),
  
  // Shipment details
  categoryId: int("categoryId").notNull(),
  description: longtext("description").notNull(),
  priority: mysqlEnum("priority", ["normal", "urgente", "critica"]).default("normal").notNull(),
  quantity: int("quantity").notNull(),
  weight: decimal("weight", { precision: 10, scale: 2 }),
  dimensions: varchar("dimensions", { length: 100 }),
  observations: text("observations"),
  
  // SLA tracking
  slaRuleId: int("slaRuleId"),
  slaDeadline: datetime("slaDeadline"),
  slaStatus: mysqlEnum("slaStatus", ["on_track", "at_risk", "overdue"]).default("on_track"),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  collectedAt: datetime("collectedAt"),
  deliveredAt: datetime("deliveredAt"),
});

export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = typeof shipments.$inferInsert;

/**
 * Shipment events/history for complete traceability
 */
export const shipmentEvents = mysqlTable("shipment_events", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  eventType: mysqlEnum("eventType", [
    "created",
    "pickup_scheduled",
    "pickup_confirmed",
    "in_transit",
    "temporary_storage",
    "delivery_route",
    "delivered",
    "delayed",
    "returned",
    "cancelled",
    "lost",
    "incident",
    "status_changed",
  ]).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  userId: int("userId").notNull(),
  location: varchar("location", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  description: text("description"),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ShipmentEvent = typeof shipmentEvents.$inferSelect;
export type InsertShipmentEvent = typeof shipmentEvents.$inferInsert;

/**
 * Pickup operations
 */
export const pickups = mysqlTable("pickups", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  driverId: int("driverId").notNull(),
  scheduledAt: datetime("scheduledAt"),
  pickedUpAt: datetime("pickedUpAt"),
  location: varchar("location", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  photoUrl: varchar("photoUrl", { length: 500 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Pickup = typeof pickups.$inferSelect;
export type InsertPickup = typeof pickups.$inferInsert;

/**
 * Delivery operations with digital signature
 */
export const deliveries = mysqlTable("deliveries", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  driverId: int("driverId").notNull(),
  deliveredAt: datetime("deliveredAt"),
  recipientName: varchar("recipientName", { length: 255 }).notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }),
  location: varchar("location", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  signatureUrl: varchar("signatureUrl", { length: 500 }),
  photoUrl: varchar("photoUrl", { length: 500 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Delivery = typeof deliveries.$inferSelect;
export type InsertDelivery = typeof deliveries.$inferInsert;

/**
 * Incidents/Occurrences tracking
 */
export const incidents = mysqlTable("incidents", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  incidentType: mysqlEnum("incidentType", [
    "delay",
    "damage",
    "lost",
    "wrong_recipient",
    "address_issue",
    "other",
  ]).notNull(),
  description: text("description").notNull(),
  severity: mysqlEnum("severity", ["low", "medium", "high"]).default("medium"),
  reportedBy: int("reportedBy").notNull(),
  resolvedAt: datetime("resolvedAt"),
  resolution: text("resolution"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = typeof incidents.$inferInsert;

/**
 * Audit log for compliance and tracking all actions
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 50 }).notNull(),
  entityId: int("entityId"),
  changes: json("changes"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * Notifications for users
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  shipmentId: int("shipmentId"),
  type: mysqlEnum("type", [
    "shipment_created",
    "pickup_scheduled",
    "pickup_confirmed",
    "in_transit",
    "delivery_arrived",
    "delivery_completed",
    "sla_warning",
    "sla_overdue",
    "incident_reported",
    "return_registered",
  ]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  readAt: datetime("readAt"),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Temporary storage tracking
 */
export const temporaryStorage = mysqlTable("temporary_storage", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  unitId: int("unitId").notNull(),
  enteredAt: datetime("enteredAt").notNull(),
  exitedAt: datetime("exitedAt"),
  position: varchar("position", { length: 100 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TemporaryStorage = typeof temporaryStorage.$inferSelect;
export type InsertTemporaryStorage = typeof temporaryStorage.$inferInsert;

/**
 * Attachments/Files for shipments
 */
export const attachments = mysqlTable("attachments", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  fileUrl: varchar("fileUrl", { length: 500 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileType: varchar("fileType", { length: 50 }),
  fileSize: int("fileSize"),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = typeof attachments.$inferInsert;
