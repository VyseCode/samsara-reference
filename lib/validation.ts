import { z } from "zod";
import { routeFixtures } from "../data/route-fixtures";

export const rangeSchema = z.enum(["7d", "30d", "90d"]).default("7d");
export const analyticsQuerySchema = z.object({ range: rangeSchema });

export const vehicleQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
  state: z
    .enum(["active", "idle", "maintenance", "out_of_service"])
    .optional(),
});

export const driverQuerySchema = z.object({
  search: z.string().trim().max(80).optional(),
});

export const tripQuerySchema = z.object({
  vehicleId: z.string().regex(/^veh-\d{3}$/).optional(),
});

export const eventQuerySchema = z.object({
  status: z.enum(["all", "open", "acknowledged", "resolved"]).default("all"),
});

export const vehicleStateSchema = z.object({
  state: z.enum(["active", "idle", "maintenance", "out_of_service"]),
});

export const eventActionSchema = z.object({
  status: z.enum(["acknowledged", "resolved"]),
});

const dueDateSchema = z
  .string()
  .min(10)
  .max(40)
  .refine((value) => !Number.isNaN(Date.parse(value)), "Choose a valid due date.");

export const maintenanceCreateSchema = z.object({
  vehicleId: z.string().regex(/^veh-\d{3}$/, "Choose a valid fleet vehicle."),
  kind: z.enum([
    "oil_change",
    "tire_rotation",
    "brake_inspection",
    "scheduled_service",
    "annual_inspection",
  ]),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
  dueAt: dueDateSchema,
  odometerMiles: z.number().int().min(0).max(2_000_000),
  description: z.string().trim().min(4).max(240),
  assignedTo: z.string().trim().min(2).max(80),
});

export const maintenanceUpdateSchema = z.object({
  status: z.enum(["in_progress", "completed"]),
});

export const routePreviewSchema = z.object({
  routeFixtureId: z
    .string()
    .refine(
      (id) => routeFixtures.some((fixture) => fixture.id === id),
      "Select a route from the local demo fixtures.",
    ),
  vehicleId: z.string().regex(/^veh-\d{3}$/).optional(),
});

export const configUpdateSchema = z
  .object({
    analyticsRange: rangeSchema.optional(),
    safetyThreshold: z.number().int().min(0).max(100).optional(),
    notificationsEnabled: z.boolean().optional(),
  })
  .refine((values) => Object.keys(values).length > 0, "Provide at least one setting.");
