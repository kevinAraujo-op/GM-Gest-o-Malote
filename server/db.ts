import { eq, and, desc, gte, lte, like, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  units,
  shipments,
  shipmentCategories,
  slaRules,
  shipmentEvents,
  pickups,
  deliveries,
  incidents,
  auditLogs,
  notifications,
  InsertShipment,
  InsertShipmentEvent,
  InsertPickup,
  InsertDelivery,
  InsertIncident,
  InsertAuditLog,
  InsertNotification,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (user.unitId !== undefined) {
      values.unitId = user.unitId;
      updateSet.unitId = user.unitId;
    }

    if (user.isActive !== undefined) {
      values.isActive = user.isActive;
      updateSet.isActive = user.isActive;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Unit operations
export async function createUnit(unit: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(units).values(unit);
  return result;
}

export async function getUnits() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(units).where(eq(units.isActive, true));
}

export async function getUnitById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(units).where(eq(units.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Shipment categories
export async function getShipmentCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(shipmentCategories).where(eq(shipmentCategories.isActive, true));
}

export async function createShipmentCategory(category: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(shipmentCategories).values(category);
}

// SLA Rules
export async function getSlaRules() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(slaRules).where(eq(slaRules.isActive, true));
}

export async function getSlaRuleByOriginDestination(originUnitId: number, destinationUnitId: number, priority: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(slaRules)
    .where(
      and(
        eq(slaRules.originUnitId, originUnitId),
        eq(slaRules.destinationUnitId, destinationUnitId),
        eq(slaRules.priority, priority as any),
        eq(slaRules.isActive, true)
      )
    )
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSlaRule(rule: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(slaRules).values(rule);
}

// Shipment operations
export async function createShipment(shipment: InsertShipment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(shipments).values(shipment);
  return result;
}

export async function getShipmentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shipments).where(eq(shipments.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getShipmentByNumber(shipmentNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shipments).where(eq(shipments.shipmentNumber, shipmentNumber)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getShipmentByQrCode(qrCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(shipments).where(eq(shipments.qrCode, qrCode)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getShipmentsByRequesterId(requesterId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(shipments)
    .where(eq(shipments.requesterId, requesterId))
    .orderBy(desc(shipments.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getShipmentsByStatus(status: string, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(shipments)
    .where(eq(shipments.status, status as any))
    .orderBy(desc(shipments.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateShipmentStatus(shipmentId: number, status: string, slaStatus?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const updateData: any = { status };
  if (slaStatus) {
    updateData.slaStatus = slaStatus;
  }
  return await db.update(shipments).set(updateData).where(eq(shipments.id, shipmentId));
}

// Shipment events
export async function createShipmentEvent(event: InsertShipmentEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(shipmentEvents).values(event);
}

export async function getShipmentEvents(shipmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(shipmentEvents)
    .where(eq(shipmentEvents.shipmentId, shipmentId))
    .orderBy(desc(shipmentEvents.createdAt));
}

// Pickup operations
export async function createPickup(pickup: InsertPickup) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(pickups).values(pickup);
}

export async function getPickupByShipmentId(shipmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(pickups).where(eq(pickups.shipmentId, shipmentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPickupsByDriverId(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(pickups)
    .where(eq(pickups.driverId, driverId))
    .orderBy(desc(pickups.createdAt));
}

// Delivery operations
export async function createDelivery(delivery: InsertDelivery) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(deliveries).values(delivery);
}

export async function getDeliveryByShipmentId(shipmentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(deliveries).where(eq(deliveries.shipmentId, shipmentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getDeliveriesByDriverId(driverId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(deliveries)
    .where(eq(deliveries.driverId, driverId))
    .orderBy(desc(deliveries.createdAt));
}

// Incident operations
export async function createIncident(incident: InsertIncident) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(incidents).values(incident);
}

export async function getIncidentsByShipmentId(shipmentId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(incidents)
    .where(eq(incidents.shipmentId, shipmentId))
    .orderBy(desc(incidents.createdAt));
}

// Audit logs
export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(auditLogs).values(log);
}

export async function getAuditLogs(limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getAuditLogsByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.userId, userId))
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit)
    .offset(offset);
}

// Notifications
export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(notifications).values(notification);
}

export async function getNotificationsByUserId(userId: number, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db
    .update(notifications)
    .set({ isRead: true, readAt: new Date() })
    .where(eq(notifications.id, notificationId));
}

// Dashboard statistics
export async function getShipmentStats(startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return null;

  const conditions = [];
  if (startDate) conditions.push(gte(shipments.createdAt, startDate));
  if (endDate) conditions.push(lte(shipments.createdAt, endDate));

  const result = await db
    .select({
      total: shipments.id,
      status: shipments.status,
    })
    .from(shipments)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  return result;
}
