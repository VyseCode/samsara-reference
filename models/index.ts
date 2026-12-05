import { model, models, Schema, type Model } from "mongoose";

export type VehicleState =
  | "active"
  | "idle"
  | "maintenance"
  | "out_of_service";
export type EventStatus = "open" | "acknowledged" | "resolved";
export type EventSeverity = "low" | "medium" | "high";
export type MaintenanceStatus =
  | "scheduled"
  | "due"
  | "in_progress"
  | "completed";

export interface VehicleRecord {
  _id: string;
  unit: number;
  makeModel: string;
  vehicleType: "cargo_van" | "box_truck" | "pickup" | "service_truck";
  year: number;
  state: VehicleState;
  driverId: string | null;
  location: {
    latitude: number;
    longitude: number;
    place: string;
    updatedAt: Date;
  };
  fuelPercent: number;
  odometerMiles: number;
  utilizationHours: number;
  maintenanceDueMiles: number;
}

export interface DriverRecord {
  _id: string;
  name: string;
  initials: string;
  role: string;
  team: string;
  safetyScore: number;
  scoreTrend: number;
  milesDriven: number;
  tripsCompleted: number;
  harshBraking: number;
  speedingEvents: number;
  status: "on_duty" | "off_duty";
  avatarTone: "blue" | "green" | "purple" | "orange" | "rose";
}

export interface TripRecord {
  _id: string;
  vehicleId: string;
  driverId: string;
  startedAt: Date;
  endedAt: Date;
  origin: string;
  destination: string;
  distanceMiles: number;
  durationMinutes: number;
  stops: number;
  safetyEvents: number;
  routeFixtureId: string;
  state: "completed" | "in_progress";
}

export interface SafetyEventRecord {
  _id: string;
  type: "harsh_braking" | "speeding" | "seatbelt" | "camera_obstruction";
  severity: EventSeverity;
  status: EventStatus;
  vehicleId: string;
  driverId: string;
  occurredAt: Date;
  location: string;
  summary: string;
  details: string;
  acknowledgedAt: Date | null;
  resolvedAt: Date | null;
}

export interface MaintenanceRecord {
  _id: string;
  vehicleId: string;
  kind:
    | "oil_change"
    | "tire_rotation"
    | "brake_inspection"
    | "scheduled_service"
    | "annual_inspection";
  status: MaintenanceStatus;
  priority: "low" | "normal" | "high";
  dueAt: Date;
  odometerMiles: number;
  description: string;
  assignedTo: string;
  completedAt: Date | null;
}

export interface AppConfigRecord {
  _id: string;
  organization: string;
  region: string;
  analyticsRange: "7d" | "30d" | "90d";
  safetyThreshold: number;
  fuelUnit: "mpg";
  notificationsEnabled: boolean;
}

const pointSchema = new Schema(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    place: { type: String, required: true },
    updatedAt: { type: Date, required: true },
  },
  { _id: false },
);

const vehicleSchema = new Schema<VehicleRecord>(
  {
    _id: { type: String, required: true },
    unit: { type: Number, required: true, unique: true },
    makeModel: { type: String, required: true },
    vehicleType: {
      type: String,
      enum: ["cargo_van", "box_truck", "pickup", "service_truck"],
      required: true,
    },
    year: { type: Number, required: true },
    state: {
      type: String,
      enum: ["active", "idle", "maintenance", "out_of_service"],
      required: true,
      default: "idle",
    },
    driverId: { type: String, default: null },
    location: { type: pointSchema, required: true },
    fuelPercent: { type: Number, min: 0, max: 100, required: true },
    odometerMiles: { type: Number, min: 0, required: true },
    utilizationHours: { type: Number, min: 0, max: 24, required: true },
    maintenanceDueMiles: { type: Number, min: 0, required: true },
  },
  { timestamps: true, versionKey: false },
);

const driverSchema = new Schema<DriverRecord>(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    initials: { type: String, required: true, maxlength: 3 },
    role: { type: String, required: true },
    team: { type: String, required: true },
    safetyScore: { type: Number, min: 0, max: 100, required: true },
    scoreTrend: { type: Number, required: true },
    milesDriven: { type: Number, min: 0, required: true },
    tripsCompleted: { type: Number, min: 0, required: true },
    harshBraking: { type: Number, min: 0, required: true },
    speedingEvents: { type: Number, min: 0, required: true },
    status: { type: String, enum: ["on_duty", "off_duty"], required: true },
    avatarTone: {
      type: String,
      enum: ["blue", "green", "purple", "orange", "rose"],
      required: true,
    },
  },
  { timestamps: true, versionKey: false },
);

const tripSchema = new Schema<TripRecord>(
  {
    _id: { type: String, required: true },
    vehicleId: { type: String, required: true, index: true },
    driverId: { type: String, required: true, index: true },
    startedAt: { type: Date, required: true, index: true },
    endedAt: { type: Date, required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    distanceMiles: { type: Number, min: 0, required: true },
    durationMinutes: { type: Number, min: 0, required: true },
    stops: { type: Number, min: 0, required: true },
    safetyEvents: { type: Number, min: 0, required: true },
    routeFixtureId: { type: String, required: true },
    state: {
      type: String,
      enum: ["completed", "in_progress"],
      required: true,
    },
  },
  { timestamps: true, versionKey: false },
);

const safetyEventSchema = new Schema<SafetyEventRecord>(
  {
    _id: { type: String, required: true },
    type: {
      type: String,
      enum: ["harsh_braking", "speeding", "seatbelt", "camera_obstruction"],
      required: true,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "acknowledged", "resolved"],
      required: true,
      default: "open",
    },
    vehicleId: { type: String, required: true, index: true },
    driverId: { type: String, required: true, index: true },
    occurredAt: { type: Date, required: true, index: true },
    location: { type: String, required: true },
    summary: { type: String, required: true },
    details: { type: String, required: true },
    acknowledgedAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

const maintenanceSchema = new Schema<MaintenanceRecord>(
  {
    _id: { type: String, required: true },
    vehicleId: { type: String, required: true, index: true },
    kind: {
      type: String,
      enum: [
        "oil_change",
        "tire_rotation",
        "brake_inspection",
        "scheduled_service",
        "annual_inspection",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "due", "in_progress", "completed"],
      required: true,
      default: "scheduled",
    },
    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      required: true,
      default: "normal",
    },
    dueAt: { type: Date, required: true },
    odometerMiles: { type: Number, min: 0, required: true },
    description: { type: String, required: true, maxlength: 240 },
    assignedTo: { type: String, required: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false },
);

const appConfigSchema = new Schema<AppConfigRecord>(
  {
    _id: { type: String, required: true, default: "fleet" },
    organization: { type: String, required: true },
    region: { type: String, required: true },
    analyticsRange: {
      type: String,
      enum: ["7d", "30d", "90d"],
      required: true,
      default: "7d",
    },
    safetyThreshold: { type: Number, min: 0, max: 100, required: true },
    fuelUnit: { type: String, enum: ["mpg"], required: true, default: "mpg" },
    notificationsEnabled: { type: Boolean, required: true, default: false },
  },
  { timestamps: true, versionKey: false },
);

export const Vehicle =
  (models.Vehicle as Model<VehicleRecord> | undefined) ??
  model<VehicleRecord>("Vehicle", vehicleSchema);
export const Driver =
  (models.Driver as Model<DriverRecord> | undefined) ??
  model<DriverRecord>("Driver", driverSchema);
export const Trip =
  (models.Trip as Model<TripRecord> | undefined) ??
  model<TripRecord>("Trip", tripSchema);
export const SafetyEvent =
  (models.SafetyEvent as Model<SafetyEventRecord> | undefined) ??
  model<SafetyEventRecord>("SafetyEvent", safetyEventSchema);
export const Maintenance =
  (models.Maintenance as Model<MaintenanceRecord> | undefined) ??
  model<MaintenanceRecord>("Maintenance", maintenanceSchema);
export const AppConfig =
  (models.AppConfig as Model<AppConfigRecord> | undefined) ??
  model<AppConfigRecord>("AppConfig", appConfigSchema);
