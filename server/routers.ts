import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createShipment,
  getShipmentById,
  getShipmentByNumber,
  getShipmentByQrCode,
  getShipmentsByRequesterId,
  getShipmentsByStatus,
  updateShipmentStatus,
  createShipmentEvent,
  getShipmentEvents,
  getUnits,
  getUnitById,
  getShipmentCategories,
  getSlaRuleByOriginDestination,
  createPickup,
  getPickupByShipmentId,
  getPickupsByDriverId,
  createDelivery,
  getDeliveryByShipmentId,
  getDeliveriesByDriverId,
  createIncident,
  getIncidentsByShipmentId,
  createAuditLog,
  getAuditLogs,
  getAuditLogsByUserId,
  createNotification,
  getNotificationsByUserId,
  markNotificationAsRead,
  getShipmentStats,
  getSlaRules,
  createSlaRule,
  createUnit,
  createShipmentCategory,
  getUserById,
} from "./db";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";

// Helper function to generate shipment number
function generateShipmentNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = nanoid(6).toUpperCase();
  return `MAL${year}${month}${day}${random}`;
}

// Helper function to generate QR code (simplified - in production use a QR library)
function generateQrCode(): string {
  return `QR-${nanoid(12).toUpperCase()}`;
}

// Helper function to calculate SLA deadline
function calculateSlaDeadline(slaHours: number): Date {
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + slaHours);
  return deadline;
}

// Helper function to check SLA status
function checkSlaStatus(deadline: Date): string {
  const now = new Date();
  const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntilDeadline < 0) return "overdue";
  if (hoursUntilDeadline < 2) return "at_risk";
  return "on_track";
}

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Units management
  units: router({
    list: protectedProcedure.query(async () => {
      return await getUnits();
    }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await getUnitById(input.id);
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string(),
          code: z.string(),
          address: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          zipCode: z.string().optional(),
          phone: z.string().optional(),
          email: z.string().optional(),
          region: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await createUnit(input);
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_UNIT",
          entityType: "unit",
          changes: input,
        });
        return result;
      }),
  }),

  // Shipment categories
  categories: router({
    list: protectedProcedure.query(async () => {
      return await getShipmentCategories();
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string(),
          code: z.string(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await createShipmentCategory(input);
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_CATEGORY",
          entityType: "category",
          changes: input,
        });
        return result;
      }),
  }),

  // SLA Rules
  slaRules: router({
    list: protectedProcedure.query(async () => {
      return await getSlaRules();
    }),

    create: adminProcedure
      .input(
        z.object({
          name: z.string(),
          originUnitId: z.number().optional(),
          destinationUnitId: z.number().optional(),
          priority: z.enum(["normal", "urgente", "critica"]),
          slaHours: z.number(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await createSlaRule(input);
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_SLA_RULE",
          entityType: "sla_rule",
          changes: input,
        });
        return result;
      }),
  }),

  // Shipments
  shipments: router({
    create: protectedProcedure
      .input(
        z.object({
          recipientName: z.string(),
          recipientEmail: z.string().optional(),
          recipientPhone: z.string().optional(),
          originUnitId: z.number(),
          destinationUnitId: z.number(),
          categoryId: z.number(),
          description: z.string(),
          priority: z.enum(["normal", "urgente", "critica"]).default("normal"),
          quantity: z.number(),
          weight: z.number().optional(),
          dimensions: z.string().optional(),
          observations: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "solicitante" && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only requesters can create shipments" });
        }

        const shipmentNumber = generateShipmentNumber();
        const qrCode = generateQrCode();

        // Get SLA rule
        const slaRule = await getSlaRuleByOriginDestination(input.originUnitId, input.destinationUnitId, input.priority);
        const slaDeadline = slaRule ? calculateSlaDeadline(slaRule.slaHours) : null;

        const shipmentData = {
          shipmentNumber,
          qrCode,
          status: "solicitacao_criada" as const,
          requesterId: ctx.user.id,
          requesterName: ctx.user.name || "Unknown",
          requesterDepartment: ctx.user.unitId ? (await getUnitById(ctx.user.unitId))?.name : undefined,
          recipientName: input.recipientName,
          recipientEmail: input.recipientEmail,
          recipientPhone: input.recipientPhone,
          originUnitId: input.originUnitId,
          destinationUnitId: input.destinationUnitId,
          categoryId: input.categoryId,
          description: input.description,
          priority: input.priority,
          quantity: input.quantity,
          weight: input.weight as any,
          dimensions: input.dimensions,
          observations: input.observations,
          slaRuleId: slaRule?.id,
          slaDeadline,
          slaStatus: "on_track" as const,
        };

        const result = await createShipment(shipmentData);
        const shipmentId = (result as any).insertId || 1;

        // Create initial event
        await createShipmentEvent({
          shipmentId: shipmentId,
          eventType: "created",
          status: "solicitacao_criada",
          userId: ctx.user.id,
          description: "Shipment created",
        });

        // Create audit log
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_SHIPMENT",
          entityType: "shipment",
          entityId: shipmentId,
          changes: shipmentData,
        });

        // Create notification
        await createNotification({
          userId: ctx.user.id,
          shipmentId: shipmentId,
          type: "shipment_created",
          title: "Remessa Criada",
          message: `Remessa ${shipmentNumber} foi criada com sucesso`,
        });

        return { id: shipmentId, shipmentNumber, qrCode };
      }),

    getById: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
      const shipment = await getShipmentById(input.id);
      if (!shipment) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Shipment not found" });
      }

      // Check access permissions
      if (
        ctx.user.role !== "admin" &&
        ctx.user.id !== shipment.requesterId &&
        ctx.user.role !== "motorista" &&
        ctx.user.role !== "destinatario"
      ) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }

      return shipment;
    }),

    getByNumber: protectedProcedure.input(z.object({ number: z.string() })).query(async ({ input }) => {
      return await getShipmentByNumber(input.number);
    }),

    getByQrCode: protectedProcedure.input(z.object({ qrCode: z.string() })).query(async ({ input }) => {
      return await getShipmentByQrCode(input.qrCode);
    }),

    list: protectedProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }).optional())
      .query(async ({ input, ctx }) => {
        const params = input || { limit: 50, offset: 0 };
        if (ctx.user.role === "solicitante") {
          return await getShipmentsByRequesterId(ctx.user.id, params.limit, params.offset);
        } else if (ctx.user.role === "admin") {
          const allShipments = await getShipmentsByStatus("solicitacao_criada", 1000, 0);
          return allShipments;
        } else if (ctx.user.role === "destinatario") {
          const allShipments = await getShipmentsByStatus("solicitacao_criada", 1000, 0);
          return allShipments.filter((s: any) => s.recipientEmail === ctx.user.email);
        }
        return [];
      }),

    listByRequester: protectedProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ input, ctx }) => {
        return await getShipmentsByRequesterId(ctx.user.id, input.limit, input.offset);
      }),

    listByStatus: adminProcedure
      .input(
        z.object({
          status: z.string(),
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return await getShipmentsByStatus(input.status, input.limit, input.offset);
      }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          status: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const shipment = await getShipmentById(input.shipmentId);
        if (!shipment) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Shipment not found" });
        }

        if (ctx.user.role !== "admin" && ctx.user.role !== "motorista") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only admins or drivers can update status" });
        }

        const slaStatus = shipment.slaDeadline ? checkSlaStatus(shipment.slaDeadline) : undefined;
        await updateShipmentStatus(input.shipmentId, input.status, slaStatus);

        // Create event
        await createShipmentEvent({
          shipmentId: input.shipmentId,
          eventType: "status_changed",
          status: input.status,
          userId: ctx.user.id,
          description: `Status changed to ${input.status}`,
        });

        // Create audit log
        await createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE_SHIPMENT_STATUS",
          entityType: "shipment",
          entityId: input.shipmentId,
          changes: { status: input.status },
        });

        return { success: true };
      }),
  }),

  // Pickups
  pickups: router({
    create: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          location: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          photoUrl: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "motorista" && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only drivers can confirm pickups" });
        }

        const pickup = await createPickup({
          shipmentId: input.shipmentId,
          driverId: ctx.user.id,
          pickedUpAt: new Date(),
          location: input.location,
          latitude: input.latitude as any,
          longitude: input.longitude as any,
          photoUrl: input.photoUrl,
          notes: input.notes,
        });
        const pickupId = (pickup as any).insertId || 1;

        await updateShipmentStatus(input.shipmentId, "coletado");
        await createShipmentEvent({
          shipmentId: input.shipmentId,
          eventType: "pickup_confirmed",
          status: "coletado",
          userId: ctx.user.id,
          location: input.location,
          latitude: input.latitude ? (input.latitude as any) : undefined,
          longitude: input.longitude ? (input.longitude as any) : undefined,
          description: "Pickup confirmed",
        });

        await createAuditLog({
          userId: ctx.user.id,
          action: "CONFIRM_PICKUP",
          entityType: "pickup",
          entityId: pickupId,
          changes: input,
        });

        return { success: true, pickupId: pickupId };
      }),

    getByShipmentId: protectedProcedure.input(z.object({ shipmentId: z.number() })).query(async ({ input }) => {
      return await getPickupByShipmentId(input.shipmentId);
    }),

    listByDriver: protectedProcedure.query(async ({ ctx }) => {
      return await getPickupsByDriverId(ctx.user.id);
    }),
  }),

  // Deliveries
  deliveries: router({
    create: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          recipientName: z.string(),
          recipientEmail: z.string().optional(),
          location: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          signatureUrl: z.string().optional(),
          photoUrl: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "motorista" && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Only drivers can confirm deliveries" });
        }

        const delivery = await createDelivery({
          shipmentId: input.shipmentId,
          driverId: ctx.user.id,
          deliveredAt: new Date(),
          recipientName: input.recipientName,
          recipientEmail: input.recipientEmail,
          location: input.location,
          latitude: input.latitude as any,
          longitude: input.longitude as any,
          signatureUrl: input.signatureUrl,
          photoUrl: input.photoUrl,
          notes: input.notes,
        });
        const deliveryId = (delivery as any).insertId || 1;

        await updateShipmentStatus(input.shipmentId, "entregue");
        await createShipmentEvent({
          shipmentId: input.shipmentId,
          eventType: "delivered",
          status: "entregue",
          userId: ctx.user.id,
          location: input.location,
          latitude: input.latitude ? (input.latitude as any) : undefined,
          longitude: input.longitude ? (input.longitude as any) : undefined,
          description: "Delivery completed",
        });

        await createAuditLog({
          userId: ctx.user.id,
          action: "CONFIRM_DELIVERY",
          entityType: "delivery",
          entityId: deliveryId,
          changes: input,
        });

        return { success: true, deliveryId: deliveryId };
      }),

    getByShipmentId: protectedProcedure.input(z.object({ shipmentId: z.number() })).query(async ({ input }) => {
      return await getDeliveryByShipmentId(input.shipmentId);
    }),

    listByDriver: protectedProcedure.query(async ({ ctx }) => {
      return await getDeliveriesByDriverId(ctx.user.id);
    }),
  }),

  // Incidents
  incidents: router({
    create: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          incidentType: z.enum(["delay", "damage", "lost", "wrong_recipient", "address_issue", "other"]),
          description: z.string(),
          severity: z.enum(["low", "medium", "high"]).default("medium"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const incident = await createIncident({
          ...input,
          reportedBy: ctx.user.id,
        });
        const incidentId = (incident as any).insertId || 1;

        await createShipmentEvent({
          shipmentId: input.shipmentId,
          eventType: "incident",
          status: "ocorrencia_registrada",
          userId: ctx.user.id,
          description: `Incident: ${input.incidentType}`,
        });

        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_INCIDENT",
          entityType: "incident",
          entityId: incidentId,
          changes: input,
        });

        return { success: true, incidentId: incidentId };
      }),

    getByShipmentId: protectedProcedure.input(z.object({ shipmentId: z.number() })).query(async ({ input }) => {
      return await getIncidentsByShipmentId(input.shipmentId);
    }),
  }),

  // Audit logs
  auditLogs: router({
    list: adminProcedure
      .input(z.object({ limit: z.number().default(100), offset: z.number().default(0) }))
      .query(async ({ input }) => {
        return await getAuditLogs(input.limit, input.offset);
      }),

    listByUser: adminProcedure
      .input(z.object({ userId: z.number(), limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ input }) => {
        return await getAuditLogsByUserId(input.userId, input.limit, input.offset);
      }),
  }),

  // Notifications
  notifications: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
      .query(async ({ input, ctx }) => {
        return await getNotificationsByUserId(ctx.user.id, input.limit, input.offset);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        await markNotificationAsRead(input.notificationId);
        return { success: true };
      }),
  }),

  // Dashboard stats
  dashboard: router({
    stats: adminProcedure
      .input(
        z.object({
          startDate: z.date().optional(),
          endDate: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        return await getShipmentStats(input.startDate, input.endDate);
      }),
  }),
});

export type AppRouter = typeof appRouter;
