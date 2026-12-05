export type VehicleState =
  | "active"
  | "idle"
  | "maintenance"
  | "out_of_service";
export type EventStatus = "open" | "acknowledged" | "resolved";
export type EventSeverity = "low" | "medium" | "high";
export type EventType =
  | "harsh_braking"
  | "speeding"
  | "seatbelt"
  | "camera_obstruction";
export type MaintenanceStatus =
  | "scheduled"
  | "due"
  | "in_progress"
  | "completed";
export type AnalyticsRange = "7d" | "30d" | "90d";

export interface FleetVehicle {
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
    updatedAt: string;
  };
  fuelPercent: number;
  odometerMiles: number;
  utilizationHours: number;
  maintenanceDueMiles: number;
}

export interface FleetDriver {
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

export interface FleetTrip {
  _id: string;
  vehicleId: string;
  driverId: string;
  startedAt: string;
  endedAt: string;
  origin: string;
  destination: string;
  distanceMiles: number;
  durationMinutes: number;
  stops: number;
  safetyEvents: number;
  routeFixtureId: string;
  state: "completed" | "in_progress";
}

export interface FleetEvent {
  _id: string;
  type: EventType;
  severity: EventSeverity;
  status: EventStatus;
  vehicleId: string;
  driverId: string;
  occurredAt: string;
  location: string;
  summary: string;
  details: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
}

export interface FleetMaintenance {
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
  dueAt: string;
  odometerMiles: number;
  description: string;
  assignedTo: string;
  completedAt: string | null;
}

export interface FleetConfig {
  _id: string;
  organization: string;
  region: string;
  analyticsRange: AnalyticsRange;
  safetyThreshold: number;
  fuelUnit: "mpg";
  notificationsEnabled: boolean;
}

export interface FleetDashboardData {
  summary: {
    vehicleCount: number;
    activeVehicles: number;
    idleVehicles: number;
    milesDriven: number;
    safetyScore: number;
    fuelPercentAverage: number;
    fuelEfficiencyMpg: number;
    openEvents: number;
    dueMaintenance: number;
  };
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  trips: FleetTrip[];
  events: FleetEvent[];
  maintenance: FleetMaintenance[];
  config: FleetConfig;
  range: AnalyticsRange;
}

export interface FleetAnalytics {
  range: AnalyticsRange;
  summary: {
    miles: number;
    trips: number;
    safetyEvents: number;
    averageSafetyScore: number;
    fuelPercentAverage: number;
    estimatedMpg: number;
  };
  series: Array<{
    date: string;
    label: string;
    miles: number;
    trips: number;
    safetyEvents: number;
  }>;
  eventsByType: Array<{ type: EventType; count: number }>;
  drivers: FleetDriver[];
}
