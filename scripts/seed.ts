import mongoose from "mongoose";
import { appConfig, drivers, maintenanceItems, safetyEvents, trips, vehicles } from "../data/seed-data";
import { AppConfig, Driver, Maintenance, SafetyEvent, Trip, Vehicle } from "../models";
import { connectToDatabase } from "../lib/db";

async function seed() {
  await connectToDatabase();

  await Promise.all([
    Vehicle.bulkWrite(
      vehicles.map((record) => ({
        updateOne: {
          filter: { _id: record._id },
          update: { $set: record },
          upsert: true,
        },
      })),
    ),
    Driver.bulkWrite(
      drivers.map((record) => ({
        updateOne: {
          filter: { _id: record._id },
          update: { $set: record },
          upsert: true,
        },
      })),
    ),
    Trip.bulkWrite(
      trips.map((record) => ({
        updateOne: {
          filter: { _id: record._id },
          update: { $set: record },
          upsert: true,
        },
      })),
    ),
    SafetyEvent.bulkWrite(
      safetyEvents.map((record) => ({
        updateOne: {
          filter: { _id: record._id },
          update: { $set: record },
          upsert: true,
        },
      })),
    ),
    Maintenance.bulkWrite(
      maintenanceItems.map((record) => ({
        updateOne: {
          filter: { _id: record._id },
          update: { $set: record },
          upsert: true,
        },
      })),
    ),
    AppConfig.updateOne({ _id: appConfig._id }, { $set: appConfig }, { upsert: true }),
  ]);

  const counts = {
    vehicles: await Vehicle.countDocuments(),
    drivers: await Driver.countDocuments(),
    trips: await Trip.countDocuments(),
    safetyEvents: await SafetyEvent.countDocuments(),
    maintenance: await Maintenance.countDocuments(),
    config: await AppConfig.countDocuments(),
  };

  console.info("Seed complete (safe idempotent upserts; no collections dropped).");
  console.info(JSON.stringify(counts, null, 2));
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
