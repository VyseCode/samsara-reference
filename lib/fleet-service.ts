import { routeFixtures } from "../data/route-fixtures";
import {
  AppConfig,
  Driver,
  Maintenance,
  SafetyEvent,
  Trip,
  Vehicle,
  type MaintenanceStatus,
  type VehicleState,
} from "../models";
import type {
  AppConfigRecord,
  EventStatus,
  MaintenanceRecord,
  SafetyEventRecord,
  TripRecord,
  VehicleRecord,
} from "../models";
import { connectToDatabase } from "./db";
import { AppError } from "./errors";

export type AnalyticsRange = "7d" | "30d" | "90d";

const rangeDays: Record<AnalyticsRange, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

const defaultConfig: AppConfigRecord = {
  _id: "fleet",
  organization: "Northstar Logistics",
  region: "San Francisco Bay Area",
  analyticsRange: "7d",
  safetyThreshold: 80,
  fuelUnit: "mpg",
  notificationsEnabled: false,
};

function rangeStart(range: AnalyticsRange) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - (rangeDays[range] - 1));
  return date;
}

function safeRegex(search: string) {
  return new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

export async function getDashboard(range: AnalyticsRange = "7d") {
  await connectToDatabase();
  const start = rangeStart(range);
  const [vehicles, drivers, trips, events, maintenance, config] = await Promise.all([
    Vehicle.find().sort({ unit: 1 }).lean(),
    Driver.find().sort({ safetyScore: -1 }).lean(),
    Trip.find({ startedAt: { $gte: start } }).sort({ startedAt: -1 }).lean(),
    SafetyEvent.find().sort({ occurredAt: -1 }).lean(),
    Maintenance.find().sort({ dueAt: 1 }).lean(),
    AppConfig.findById("fleet").lean(),
  ]);

  const activeVehicles = vehicles.filter((vehicle) => vehicle.state === "active").length;
  const fuelAverage = vehicles.length
    ? Math.round(
        vehicles.reduce((total, vehicle) => total + vehicle.fuelPercent, 0) /
          vehicles.length,
      )
    : 0;
  const safetyScore = drivers.length
    ? Math.round(
        drivers.reduce((total, driver) => total + driver.safetyScore, 0) /
          drivers.length,
      )
    : 0;
  const milesDriven = trips.reduce((total, trip) => total + trip.distanceMiles, 0);
  const openEvents = events.filter((event) => event.status === "open").length;
  const dueMaintenance = maintenance.filter(
    (item) => item.status === "due" || item.status === "in_progress",
  ).length;

  return {
    summary: {
      vehicleCount: vehicles.length,
      activeVehicles,
      idleVehicles: vehicles.filter((vehicle) => vehicle.state === "idle").length,
      milesDriven,
      safetyScore,
      fuelPercentAverage: fuelAverage,
      fuelEfficiencyMpg: 8.2,
      openEvents,
      dueMaintenance,
    },
    vehicles,
    drivers,
    trips,
    events,
    maintenance,
    config: config ?? defaultConfig,
    range,
  };
}

export async function listVehicles(filters: {
  search?: string;
  state?: VehicleState;
}) {
  await connectToDatabase();
  const query: Record<string, unknown> = {};
  if (filters.state) query.state = filters.state;
  if (filters.search) {
    const matcher = safeRegex(filters.search);
    query.$or = [
      { makeModel: matcher },
      { "location.place": matcher },
      { unit: Number.isNaN(Number(filters.search)) ? undefined : Number(filters.search) },
    ];
    query.$or = (query.$or as Array<Record<string, unknown>>).filter(
      (item) => !("unit" in item) || item.unit !== undefined,
    );
  }
  return Vehicle.find(query).sort({ unit: 1 }).lean();
}

export async function listDrivers(search?: string) {
  await connectToDatabase();
  const query = search
    ? { $or: [{ name: safeRegex(search) }, { team: safeRegex(search) }] }
    : {};
  return Driver.find(query).sort({ safetyScore: -1, name: 1 }).lean();
}

export async function listTrips(vehicleId?: string) {
  await connectToDatabase();
  return Trip.find(vehicleId ? { vehicleId } : {})
    .sort({ startedAt: -1 })
    .lean();
}

export async function listEvents(status: "all" | EventStatus = "all") {
  await connectToDatabase();
  return SafetyEvent.find(status === "all" ? {} : { status })
    .sort({ occurredAt: -1 })
    .lean();
}

export async function listMaintenance() {
  await connectToDatabase();
  return Maintenance.find().sort({ dueAt: 1 }).lean();
}

export async function updateVehicleState(id: string, state: VehicleState) {
  await connectToDatabase();
  const vehicle = await Vehicle.findByIdAndUpdate(
    id,
    { $set: { state } },
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!vehicle) throw new AppError("Vehicle not found.", 404);
  return vehicle;
}

export async function updateEventStatus(id: string, status: EventStatus) {
  await connectToDatabase();
  const event = await SafetyEvent.findById(id);
  if (!event) throw new AppError("Safety event not found.", 404);

  if (event.status === "resolved") {
    if (status === "resolved") return event.toObject();
    throw new AppError("Resolved events cannot be reopened in this demo.", 409);
  }
  if (status === "acknowledged" && event.status === "acknowledged") {
    return event.toObject();
  }

  const now = new Date();
  event.status = status;
  if (status === "acknowledged" && !event.acknowledgedAt) {
    event.acknowledgedAt = now;
  }
  if (status === "resolved") {
    event.acknowledgedAt ??= now;
    event.resolvedAt = now;
  }
  await event.save();
  return event.toObject();
}

export async function createMaintenance(input: {
  vehicleId: string;
  kind: MaintenanceRecord["kind"];
  priority: MaintenanceRecord["priority"];
  dueAt: string;
  odometerMiles: number;
  description: string;
  assignedTo: string;
}) {
  await connectToDatabase();
  const vehicle = await Vehicle.findById(input.vehicleId).lean();
  if (!vehicle) throw new AppError("Vehicle not found.", 404);

  const dueAt = new Date(input.dueAt);
  if (Number.isNaN(dueAt.getTime())) {
    throw new AppError("Choose a valid maintenance date.", 400);
  }

  const record = await Maintenance.create({
    _id: `mnt-manual-${Date.now().toString(36)}`,
    ...input,
    dueAt,
    status: dueAt.getTime() < Date.now() ? "due" : "scheduled",
    completedAt: null,
  });
  return record.toObject();
}

export async function updateMaintenanceStatus(
  id: string,
  status: "in_progress" | "completed",
) {
  await connectToDatabase();
  const item = await Maintenance.findById(id);
  if (!item) throw new AppError("Maintenance work order not found.", 404);
  if (item.status === "completed") {
    if (status === "completed") return item.toObject();
    throw new AppError("Completed work orders cannot be reopened.", 409);
  }
  if (status === "in_progress" && item.status === "in_progress") {
    return item.toObject();
  }

  item.status = status as MaintenanceStatus;
  item.completedAt = status === "completed" ? new Date() : null;
  await item.save();
  return item.toObject();
}

export async function getRoutePreview(routeFixtureId: string, vehicleId?: string) {
  const fixture = routeFixtures.find((candidate) => candidate.id === routeFixtureId);
  if (!fixture) throw new AppError("Route fixture not found.", 404);

  await connectToDatabase();
  const vehicle = vehicleId ? await Vehicle.findById(vehicleId).lean() : null;
  if (vehicleId && !vehicle) throw new AppError("Vehicle not found.", 404);

  return {
    ...fixture,
    vehicle: vehicle
      ? { id: vehicle._id, unit: vehicle.unit, makeModel: vehicle.makeModel }
      : null,
    simulation: true,
    note: "Preview uses a fixed local route fixture. No dispatch or external routing occurs.",
  };
}

export async function getAnalytics(range: AnalyticsRange) {
  await connectToDatabase();
  const start = rangeStart(range);
  const [trips, events, drivers, vehicles] = await Promise.all([
    Trip.find({ startedAt: { $gte: start } }).sort({ startedAt: 1 }).lean(),
    SafetyEvent.find({ occurredAt: { $gte: start } })
      .sort({ occurredAt: 1 })
      .lean(),
    Driver.find().sort({ safetyScore: -1 }).lean(),
    Vehicle.find().lean(),
  ]);

  const series = Array.from({ length: rangeDays[range] }, (_, index) => {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + index);
    const key = day.toISOString().slice(0, 10);
    const dayTrips = trips.filter(
      (trip) => trip.startedAt.toISOString().slice(0, 10) === key,
    );
    const dayEvents = events.filter(
      (event) => event.occurredAt.toISOString().slice(0, 10) === key,
    );
    return {
      date: key,
      label: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(day),
      miles: Math.round(dayTrips.reduce((sum, trip) => sum + trip.distanceMiles, 0)),
      trips: dayTrips.length,
      safetyEvents: dayEvents.length,
    };
  });

  const eventTypes = [
    "harsh_braking",
    "speeding",
    "seatbelt",
    "camera_obstruction",
  ] as const;
  const eventsByType = eventTypes.map((type) => ({
    type,
    count: events.filter((event) => event.type === type).length,
  }));
  const avgSafetyScore = drivers.length
    ? Math.round(
        drivers.reduce((sum, driver) => sum + driver.safetyScore, 0) /
          drivers.length,
      )
    : 0;
  const fuelPercentAverage = vehicles.length
    ? Math.round(
        vehicles.reduce((sum, vehicle) => sum + vehicle.fuelPercent, 0) /
          vehicles.length,
      )
    : 0;

  return {
    range,
    summary: {
      miles: Math.round(trips.reduce((sum, trip) => sum + trip.distanceMiles, 0)),
      trips: trips.length,
      safetyEvents: events.length,
      averageSafetyScore: avgSafetyScore,
      fuelPercentAverage,
      estimatedMpg: 8.2,
    },
    series,
    eventsByType,
    drivers,
  };
}

export async function getConfig() {
  await connectToDatabase();
  return (await AppConfig.findById("fleet").lean()) ?? defaultConfig;
}

export async function updateConfig(
  input: Partial<Pick<AppConfigRecord, "analyticsRange" | "safetyThreshold" | "notificationsEnabled">>,
) {
  await connectToDatabase();
  const insertDefaults: Record<string, unknown> = {
    organization: defaultConfig.organization,
    region: defaultConfig.region,
    analyticsRange: defaultConfig.analyticsRange,
    safetyThreshold: defaultConfig.safetyThreshold,
    fuelUnit: defaultConfig.fuelUnit,
    notificationsEnabled: defaultConfig.notificationsEnabled,
  };
  for (const key of Object.keys(input)) delete insertDefaults[key];

  return (
    (await AppConfig.findByIdAndUpdate(
      "fleet",
      {
        $set: input,
        $setOnInsert: insertDefaults,
      },
      { returnDocument: "after", runValidators: true, upsert: true },
    ).lean()) ?? defaultConfig
  );
}

export type DashboardEvent = SafetyEventRecord;
export type DashboardTrip = TripRecord;
export type DashboardVehicle = VehicleRecord;
