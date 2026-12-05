import type {
  AppConfigRecord,
  DriverRecord,
  MaintenanceRecord,
  SafetyEventRecord,
  TripRecord,
  VehicleRecord,
} from "../models";

const reportedAt = new Date("2026-12-05T17:00:00.000Z");

function vehicle(
  unit: number,
  makeModel: string,
  vehicleType: VehicleRecord["vehicleType"],
  year: number,
  state: VehicleRecord["state"],
  driverId: string | null,
  latitude: number,
  longitude: number,
  place: string,
  fuelPercent: number,
  odometerMiles: number,
  utilizationHours: number,
  maintenanceDueMiles: number,
): VehicleRecord {
  return {
    _id: `veh-${unit}`,
    unit,
    makeModel,
    vehicleType,
    year,
    state,
    driverId,
    location: { latitude, longitude, place, updatedAt: reportedAt },
    fuelPercent,
    odometerMiles,
    utilizationHours,
    maintenanceDueMiles,
  };
}

export const vehicles: VehicleRecord[] = [
  vehicle(204, "Ford Transit 350", "cargo_van", 2024, "active", "drv-ava", 37.776, -122.41, "SoMa, San Francisco", 72, 28410, 7.2, 30410),
  vehicle(118, "Chevrolet Express", "cargo_van", 2023, "idle", "drv-miles", 37.804, -122.271, "Uptown, Oakland", 48, 42150, 3.8, 45150),
  vehicle(327, "Ford F-250", "pickup", 2024, "active", "drv-noah", 37.855, -122.27, "North Berkeley", 83, 17220, 6.5, 20220),
  vehicle(215, "Mercedes Sprinter", "cargo_van", 2022, "maintenance", "drv-zoe", 37.832, -122.286, "Emeryville service yard", 31, 55720, 2.1, 55700),
  vehicle(106, "Isuzu NPR HD", "box_truck", 2023, "active", "drv-aria", 37.761, -122.414, "Mission District, San Francisco", 66, 33984, 8.1, 36984),
  vehicle(411, "Ford Transit 250", "cargo_van", 2021, "active", "drv-eli", 37.787, -122.407, "Civic Center, San Francisco", 55, 63102, 6.8, 66102),
  vehicle(309, "Ram 2500", "service_truck", 2024, "active", "drv-ivy", 37.798, -122.271, "Jack London Square, Oakland", 89, 19040, 5.9, 22040),
  vehicle(250, "Ford E-Transit", "cargo_van", 2025, "idle", "drv-luca", 37.764, -122.42, "Potrero Hill, San Francisco", 92, 6450, 2.4, 9450),
  vehicle(192, "Chevrolet Silverado 2500", "pickup", 2022, "active", "drv-maya", 37.872, -122.273, "Berkeley North", 43, 48920, 7.4, 51920),
  vehicle(530, "Freightliner M2", "box_truck", 2021, "active", "drv-owen", 37.563, -122.323, "San Mateo warehouse", 61, 78110, 8.6, 81110),
  vehicle(611, "Ford Transit 350", "cargo_van", 2023, "active", "drv-ruby", 37.731, -122.39, "Daly City, CA", 36, 34720, 6.1, 37720),
  vehicle(722, "Toyota Tacoma", "pickup", 2024, "idle", "drv-sage", 37.831, -122.286, "Emeryville service yard", 78, 13680, 1.8, 16680),
  vehicle(804, "Mercedes Sprinter", "cargo_van", 2020, "active", "drv-ava", 37.809, -122.268, "Oakland Convention Center", 24, 84220, 7.6, 87220),
  vehicle(918, "Isuzu NPR", "box_truck", 2022, "out_of_service", null, 37.832, -122.286, "Emeryville service yard", 18, 66810, 0, 66800),
  vehicle(125, "Ford F-150", "pickup", 2023, "active", "drv-miles", 37.78, -122.39, "South Beach, San Francisco", 69, 26610, 5.7, 29610),
  vehicle(136, "Chevrolet Express 3500", "cargo_van", 2021, "active", "drv-noah", 37.789, -122.396, "Financial District, San Francisco", 57, 58301, 7.1, 61301),
  vehicle(148, "Ford Transit 250", "cargo_van", 2025, "idle", "drv-aria", 37.82, -122.272, "West Oakland", 94, 5320, 2.2, 8320),
  vehicle(157, "GMC Sierra 2500", "pickup", 2023, "active", "drv-eli", 37.758, -122.42, "Dogpatch, San Francisco", 46, 29100, 6.3, 32100),
  vehicle(168, "Ram ProMaster 2500", "cargo_van", 2022, "active", "drv-ivy", 37.799, -122.27, "Oakland City Center", 39, 50260, 6.9, 53260),
  vehicle(179, "Ford F-350", "service_truck", 2024, "idle", "drv-luca", 37.871, -122.275, "Berkeley North", 76, 15870, 2.9, 18870),
  vehicle(188, "Chevrolet Silverado 1500", "pickup", 2022, "active", "drv-maya", 37.779, -122.413, "Union Square, San Francisco", 29, 46620, 7.8, 49620),
  vehicle(199, "Ford Transit 350", "cargo_van", 2023, "active", "drv-owen", 37.745, -122.42, "Outer Mission, San Francisco", 64, 37540, 5.6, 40540),
  vehicle(222, "Hino 268A", "box_truck", 2021, "out_of_service", null, 37.832, -122.286, "Emeryville service yard", 14, 91120, 0, 91000),
  vehicle(245, "Nissan Frontier", "pickup", 2024, "maintenance", "drv-ruby", 37.832, -122.286, "Emeryville service yard", 52, 20740, 1.1, 20700),
];

export const drivers: DriverRecord[] = [
  { _id: "drv-ava", name: "Avery Chen", initials: "AC", role: "Delivery driver", team: "Bay Area North", safetyScore: 98, scoreTrend: 3, milesDriven: 528, tripsCompleted: 31, harshBraking: 1, speedingEvents: 0, status: "on_duty", avatarTone: "blue" },
  { _id: "drv-miles", name: "Miles Carter", initials: "MC", role: "Fleet operator", team: "Oakland", safetyScore: 96, scoreTrend: 2, milesDriven: 462, tripsCompleted: 28, harshBraking: 2, speedingEvents: 0, status: "off_duty", avatarTone: "green" },
  { _id: "drv-noah", name: "Noah Patel", initials: "NP", role: "Delivery driver", team: "Bay Area North", safetyScore: 94, scoreTrend: 1, milesDriven: 391, tripsCompleted: 24, harshBraking: 2, speedingEvents: 1, status: "on_duty", avatarTone: "purple" },
  { _id: "drv-zoe", name: "Zoe Ramirez", initials: "ZR", role: "Service technician", team: "East Bay", safetyScore: 91, scoreTrend: -2, milesDriven: 282, tripsCompleted: 19, harshBraking: 3, speedingEvents: 1, status: "off_duty", avatarTone: "orange" },
  { _id: "drv-aria", name: "Aria Williams", initials: "AW", role: "Delivery driver", team: "San Francisco", safetyScore: 97, scoreTrend: 4, milesDriven: 515, tripsCompleted: 29, harshBraking: 1, speedingEvents: 0, status: "on_duty", avatarTone: "rose" },
  { _id: "drv-eli", name: "Eli Thompson", initials: "ET", role: "Fleet operator", team: "San Francisco", safetyScore: 89, scoreTrend: -3, milesDriven: 431, tripsCompleted: 26, harshBraking: 4, speedingEvents: 2, status: "on_duty", avatarTone: "blue" },
  { _id: "drv-ivy", name: "Ivy Brooks", initials: "IB", role: "Service technician", team: "Oakland", safetyScore: 95, scoreTrend: 2, milesDriven: 354, tripsCompleted: 21, harshBraking: 1, speedingEvents: 1, status: "off_duty", avatarTone: "green" },
  { _id: "drv-luca", name: "Luca Morgan", initials: "LM", role: "Delivery driver", team: "East Bay", safetyScore: 93, scoreTrend: 0, milesDriven: 308, tripsCompleted: 20, harshBraking: 2, speedingEvents: 1, status: "on_duty", avatarTone: "purple" },
  { _id: "drv-maya", name: "Maya Johnson", initials: "MJ", role: "Fleet operator", team: "San Francisco", safetyScore: 99, scoreTrend: 1, milesDriven: 483, tripsCompleted: 27, harshBraking: 0, speedingEvents: 0, status: "off_duty", avatarTone: "orange" },
  { _id: "drv-owen", name: "Owen Foster", initials: "OF", role: "Delivery driver", team: "Peninsula", safetyScore: 88, scoreTrend: -4, milesDriven: 376, tripsCompleted: 22, harshBraking: 4, speedingEvents: 2, status: "on_duty", avatarTone: "rose" },
  { _id: "drv-ruby", name: "Ruby Sullivan", initials: "RS", role: "Fleet operator", team: "Peninsula", safetyScore: 92, scoreTrend: 2, milesDriven: 292, tripsCompleted: 18, harshBraking: 2, speedingEvents: 1, status: "off_duty", avatarTone: "blue" },
  { _id: "drv-sage", name: "Sage Kim", initials: "SK", role: "Service technician", team: "East Bay", safetyScore: 90, scoreTrend: -1, milesDriven: 244, tripsCompleted: 15, harshBraking: 3, speedingEvents: 1, status: "on_duty", avatarTone: "green" },
];

function trip(
  id: string,
  vehicleId: string,
  driverId: string,
  day: string,
  startHour: number,
  origin: string,
  destination: string,
  distanceMiles: number,
  durationMinutes: number,
  stops: number,
  safetyEvents: number,
  routeFixtureId: string,
  state: TripRecord["state"] = "completed",
): TripRecord {
  const startedAt = new Date(`${day}T${String(startHour).padStart(2, "0")}:15:00.000Z`);
  return {
    _id: id,
    vehicleId,
    driverId,
    startedAt,
    endedAt: new Date(startedAt.getTime() + durationMinutes * 60_000),
    origin,
    destination,
    distanceMiles,
    durationMinutes,
    stops,
    safetyEvents,
    routeFixtureId,
    state,
  };
}

export const trips: TripRecord[] = [
  trip("trip-2026-12-05-01", "veh-204", "drv-ava", "2026-12-05", 9, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 34, 2, 0, "bay-delivery", "in_progress"),
  trip("trip-2026-12-05-02", "veh-106", "drv-aria", "2026-12-05", 8, "Mission District, San Francisco", "San Mateo warehouse", 18.4, 42, 1, 0, "peninsula-supply"),
  trip("trip-2026-12-04-01", "veh-327", "drv-noah", "2026-12-04", 10, "Emeryville service yard", "Berkeley North", 8.6, 27, 1, 0, "east-bay-loop"),
  trip("trip-2026-12-04-02", "veh-530", "drv-owen", "2026-12-04", 7, "Mission depot, San Francisco", "San Mateo warehouse", 18.4, 46, 2, 1, "peninsula-supply"),
  trip("trip-2026-12-03-01", "veh-411", "drv-eli", "2026-12-03", 11, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 39, 2, 1, "bay-delivery"),
  trip("trip-2026-12-03-02", "veh-309", "drv-ivy", "2026-12-03", 8, "Emeryville service yard", "Berkeley North", 8.6, 25, 1, 0, "east-bay-loop"),
  trip("trip-2026-12-02-01", "veh-192", "drv-maya", "2026-12-02", 9, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 31, 3, 0, "bay-delivery"),
  trip("trip-2026-12-02-02", "veh-611", "drv-ruby", "2026-12-02", 13, "Mission depot, San Francisco", "San Mateo warehouse", 18.4, 49, 1, 0, "peninsula-supply"),
  trip("trip-2026-12-01-01", "veh-136", "drv-noah", "2026-12-01", 8, "Emeryville service yard", "Berkeley North", 8.6, 29, 2, 0, "east-bay-loop"),
  trip("trip-2026-11-30-01", "veh-125", "drv-miles", "2026-11-30", 10, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 37, 1, 0, "bay-delivery"),
  trip("trip-2026-11-28-01", "veh-804", "drv-ava", "2026-11-28", 8, "Mission depot, San Francisco", "San Mateo warehouse", 18.4, 43, 2, 0, "peninsula-supply"),
  trip("trip-2026-11-25-01", "veh-168", "drv-ivy", "2026-11-25", 9, "Emeryville service yard", "Berkeley North", 8.6, 30, 2, 1, "east-bay-loop"),
  trip("trip-2026-11-19-01", "veh-188", "drv-maya", "2026-11-19", 7, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 36, 1, 0, "bay-delivery"),
  trip("trip-2026-11-12-01", "veh-199", "drv-owen", "2026-11-12", 8, "Mission depot, San Francisco", "San Mateo warehouse", 18.4, 51, 2, 1, "peninsula-supply"),
  trip("trip-2026-11-01-01", "veh-157", "drv-eli", "2026-11-01", 9, "Emeryville service yard", "Berkeley North", 8.6, 26, 1, 0, "east-bay-loop"),
  trip("trip-2026-10-22-01", "veh-250", "drv-luca", "2026-10-22", 10, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 35, 2, 0, "bay-delivery"),
  trip("trip-2026-10-14-01", "veh-722", "drv-sage", "2026-10-14", 8, "Emeryville service yard", "Berkeley North", 8.6, 28, 1, 0, "east-bay-loop"),
  trip("trip-2026-10-08-01", "veh-530", "drv-owen", "2026-10-08", 12, "Mission depot, San Francisco", "San Mateo warehouse", 18.4, 47, 2, 2, "peninsula-supply"),
  trip("trip-2026-09-23-01", "veh-204", "drv-ava", "2026-09-23", 9, "SoMa depot, San Francisco", "Uptown, Oakland", 12.8, 32, 1, 0, "bay-delivery"),
  trip("trip-2026-09-09-01", "veh-327", "drv-noah", "2026-09-09", 8, "Emeryville service yard", "Berkeley North", 8.6, 26, 1, 0, "east-bay-loop"),
];

function event(
  id: string,
  type: SafetyEventRecord["type"],
  severity: SafetyEventRecord["severity"],
  status: SafetyEventRecord["status"],
  vehicleId: string,
  driverId: string,
  occurredAt: string,
  location: string,
  summary: string,
  details: string,
): SafetyEventRecord {
  const acknowledgedAt =
    status === "open" ? null : new Date(new Date(occurredAt).getTime() + 10 * 60_000);
  const resolvedAt =
    status === "resolved" ? new Date(new Date(occurredAt).getTime() + 35 * 60_000) : null;
  return {
    _id: id,
    type,
    severity,
    status,
    vehicleId,
    driverId,
    occurredAt: new Date(occurredAt),
    location,
    summary,
    details,
    acknowledgedAt,
    resolvedAt,
  };
}

export const safetyEvents: SafetyEventRecord[] = [
  event("evt-2026-1205-01", "harsh_braking", "high", "open", "veh-204", "drv-ava", "2026-12-05T16:20:00.000Z", "Market St & 5th, San Francisco", "Harsh braking detected", "A deceleration event crossed the demo review threshold. This fixture is simulated and does not contain video or live telemetry."),
  event("evt-2026-1205-02", "speeding", "medium", "open", "veh-530", "drv-owen", "2026-12-05T15:05:00.000Z", "US-101 near San Mateo", "Speed threshold exceeded", "A synthetic trip segment exceeded the configured demo speed threshold for 42 seconds."),
  event("evt-2026-1204-01", "seatbelt", "high", "acknowledged", "veh-411", "drv-eli", "2026-12-04T20:14:00.000Z", "Van Ness Ave, San Francisco", "Seatbelt reminder event", "The fixture marks a simulated seatbelt reminder for a completed trip. No camera footage is available."),
  event("evt-2026-1204-02", "camera_obstruction", "low", "open", "veh-309", "drv-ivy", "2026-12-04T18:35:00.000Z", "Broadway, Oakland", "Camera view obstruction", "A synthetic device health event is included for workflow demonstration only."),
  event("evt-2026-1203-01", "harsh_braking", "medium", "resolved", "veh-192", "drv-maya", "2026-12-03T19:41:00.000Z", "Ashby Ave, Berkeley", "Harsh braking detected", "The fixture was reviewed and resolved. Event classification is illustrative."),
  event("evt-2026-1202-01", "speeding", "high", "open", "veh-611", "drv-ruby", "2026-12-02T21:16:00.000Z", "I-280 near Daly City", "Speed threshold exceeded", "A synthetic route segment exceeded the demo threshold for 67 seconds."),
  event("evt-2026-1201-01", "harsh_braking", "low", "acknowledged", "veh-136", "drv-noah", "2026-12-01T18:03:00.000Z", "7th St, Oakland", "Harsh braking detected", "A fixed demo event with no associated video or external data."),
  event("evt-2026-1130-01", "seatbelt", "medium", "open", "veh-125", "drv-miles", "2026-11-30T17:48:00.000Z", "Folsom St, San Francisco", "Seatbelt reminder event", "A synthetic safety reminder event included for reference UI workflows."),
  event("evt-2026-1128-01", "speeding", "low", "resolved", "veh-804", "drv-ava", "2026-11-28T19:02:00.000Z", "I-80 near Emeryville", "Speed threshold exceeded", "This resolved event is part of the seeded history and is not a real driving record."),
  event("evt-2026-1125-01", "harsh_braking", "medium", "open", "veh-168", "drv-ivy", "2026-11-25T18:36:00.000Z", "Broadway, Oakland", "Harsh braking detected", "A simulated brake event from a deterministic route fixture."),
  event("evt-2026-1119-01", "camera_obstruction", "low", "open", "veh-188", "drv-maya", "2026-11-19T17:20:00.000Z", "Market St, San Francisco", "Camera view obstruction", "Synthetic device-health event; no image or video was recorded."),
  event("evt-2026-1112-01", "speeding", "high", "acknowledged", "veh-199", "drv-owen", "2026-11-12T19:22:00.000Z", "US-101 near San Mateo", "Speed threshold exceeded", "A historical synthetic speed event used for the demo analytics."),
];

function maintenance(
  id: string,
  vehicleId: string,
  kind: MaintenanceRecord["kind"],
  status: MaintenanceRecord["status"],
  priority: MaintenanceRecord["priority"],
  dueAt: string,
  odometerMiles: number,
  description: string,
  assignedTo: string,
): MaintenanceRecord {
  return {
    _id: id,
    vehicleId,
    kind,
    status,
    priority,
    dueAt: new Date(dueAt),
    odometerMiles,
    description,
    assignedTo,
    completedAt: status === "completed" ? new Date("2026-11-27T18:00:00.000Z") : null,
  };
}

export const maintenanceItems: MaintenanceRecord[] = [
  maintenance("mnt-204-01", "veh-204", "oil_change", "scheduled", "normal", "2026-12-09T17:00:00.000Z", 30410, "Routine oil and filter change", "Northstar service bay"),
  maintenance("mnt-215-01", "veh-215", "brake_inspection", "due", "high", "2026-12-04T17:00:00.000Z", 55700, "Inspect front brake pads and rotors", "East Bay Fleet Shop"),
  maintenance("mnt-918-01", "veh-918", "annual_inspection", "in_progress", "high", "2026-12-07T17:00:00.000Z", 66800, "Annual safety inspection and lights check", "Northstar service bay"),
  maintenance("mnt-327-01", "veh-327", "tire_rotation", "scheduled", "low", "2026-12-12T17:00:00.000Z", 20220, "Rotate tires and check pressure", "Berkeley Tire Center"),
  maintenance("mnt-245-01", "veh-245", "scheduled_service", "due", "normal", "2026-12-05T17:00:00.000Z", 20700, "Inspect suspension and replace cabin filter", "East Bay Fleet Shop"),
  maintenance("mnt-530-01", "veh-530", "oil_change", "completed", "normal", "2026-11-27T17:00:00.000Z", 78100, "Routine oil and filter change", "Northstar service bay"),
  maintenance("mnt-222-01", "veh-222", "brake_inspection", "scheduled", "high", "2026-12-10T17:00:00.000Z", 91000, "Brake system inspection", "Northstar service bay"),
  maintenance("mnt-118-01", "veh-118", "tire_rotation", "completed", "low", "2026-11-24T17:00:00.000Z", 42100, "Rotate tires and verify alignment", "Oakland Tire Center"),
];

export const appConfig: AppConfigRecord = {
  _id: "fleet",
  organization: "Northstar Logistics",
  region: "San Francisco Bay Area",
  analyticsRange: "7d",
  safetyThreshold: 80,
  fuelUnit: "mpg",
  notificationsEnabled: false,
};
