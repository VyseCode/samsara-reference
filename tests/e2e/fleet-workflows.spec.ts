import { expect, test } from "@playwright/test";
import mongoose from "mongoose";
import { AppConfig, Maintenance, SafetyEvent, Vehicle } from "../../models";
import { connectToDatabase } from "../../lib/db";

let smokeMaintenanceId = "";
let changedVehicle = false;
let resolvedEvent = false;
let changedConfig = false;

test.afterAll(async () => {
  try {
    await connectToDatabase();
    if (smokeMaintenanceId) {
      await Maintenance.deleteOne({ _id: smokeMaintenanceId });
    }
    if (changedVehicle) {
      await Vehicle.updateOne({ _id: "veh-204" }, { $set: { state: "active" } });
    }
    if (resolvedEvent) {
      await SafetyEvent.updateOne(
        { _id: "evt-2026-1205-01" },
        { $set: { status: "open", acknowledgedAt: null, resolvedAt: null } },
      );
    }
    if (changedConfig) {
      await AppConfig.updateOne({ _id: "fleet" }, { $set: { analyticsRange: "7d" } });
    }
  } finally {
    await mongoose.disconnect();
  }
});

test("fleet inventory, trip preview, safety, service, scores, analytics, and reload", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Fleet overview" })).toBeVisible();
  await expect(page.getByText("Simulation environment.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Unit 204/ }).first()).toBeVisible();

  await page.getByRole("button", { name: "Vehicles" }).click();
  await expect(page.getByRole("heading", { name: "Fleet inventory" })).toBeVisible();
  const search = page.getByRole("textbox", { name: "Search vehicles" });
  await search.fill("204");
  await expect(page.locator(".asset-row")).toHaveCount(1);
  const stateFilter = page.getByRole("combobox", { name: "Filter vehicles by status" });
  await stateFilter.selectOption("active");
  await expect(page.locator(".asset-row")).toHaveCount(1);
  await stateFilter.selectOption("all");

  const stateResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/vehicles/veh-204") &&
      response.request().method() === "PATCH",
  );
  await page.getByLabel("Update unit 204 status").selectOption("idle");
  expect((await stateResponse).ok()).toBeTruthy();
  changedVehicle = true;
  const restoreResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/vehicles/veh-204") &&
      response.request().method() === "PATCH",
  );
  await page.getByLabel("Update unit 204 status").selectOption("active");
  expect((await restoreResponse).ok()).toBeTruthy();

  await page.getByRole("button", { name: "Trips" }).click();
  await expect(page.getByRole("heading", { name: "Trip history" })).toBeVisible();
  await page.locator(".trip-table tbody tr").first().click();
  await expect(page.locator(".trip-detail-panel")).toBeVisible();
  const invalidPreview = await page.request.post("/api/trips/preview", {
    data: { routeFixtureId: "external-map-route" },
  });
  expect(invalidPreview.status()).toBe(400);
  const previewResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/trips/preview") &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: /Preview route/ }).click();
  expect((await previewResponse).ok()).toBeTruthy();
  await expect(page.getByText("FIXTURE ONLY")).toBeVisible();

  await page.getByRole("button", { name: "Safety" }).click();
  await expect(page.getByRole("heading", { name: "Safety event inbox" })).toBeVisible();
  const eventRow = page
    .locator(".event-row")
    .filter({ has: page.locator(".status-badge.open") })
    .first();
  await eventRow.click();
  const acknowledgeResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/events/") &&
      response.request().method() === "PATCH",
  );
  await page.locator(".event-detail").getByRole("button", { name: "Acknowledge", exact: true }).click();
  expect((await acknowledgeResponse).ok()).toBeTruthy();
  resolvedEvent = true;
  await expect(page.locator(".event-detail .status-badge.acknowledged")).toBeVisible();
  const resolveResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/events/") &&
      response.request().method() === "PATCH",
  );
  await page.locator(".event-detail").getByRole("button", { name: "Resolve event", exact: true }).click();
  expect((await resolveResponse).ok()).toBeTruthy();
  await expect(page.locator(".event-detail .status-badge.resolved")).toBeVisible();

  await page.getByRole("button", { name: "Maintenance" }).click();
  await expect(page.getByRole("heading", { name: "Schedule service" })).toBeVisible();
  await page.getByLabel("Vehicle").selectOption("veh-204");
  await page.getByLabel("Work order notes").fill("E2E smoke service");
  const maintenanceResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/maintenance") &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Schedule maintenance" }).click();
  const created = await maintenanceResponse;
  expect(created.status()).toBe(201);
  smokeMaintenanceId = (await created.json())._id as string;
  const smokeRow = page.getByRole("row").filter({ hasText: "E2E smoke service" });
  await expect(smokeRow).toBeVisible();
  await smokeRow.getByRole("button", { name: "Start service for unit 204" }).click();
  await expect(smokeRow.getByText("in progress")).toBeVisible();
  await smokeRow.getByRole("button", { name: "Complete service for unit 204" }).click();
  await expect(smokeRow.getByText("completed")).toBeVisible();

  await page.getByRole("button", { name: "Drivers" }).click();
  await expect(page.getByRole("heading", { name: "Driver safety scores" })).toBeVisible();
  const driverSearch = page.getByRole("textbox", { name: "Search drivers" });
  await driverSearch.fill("Avery");
  await expect(page.locator(".driver-card")).toHaveCount(1);
  await driverSearch.fill("");
  await page.getByRole("button", { name: /Avery Chen/ }).click();
  await page.getByRole("button", { name: /Miles Carter/ }).click();
  await expect(page.getByRole("heading", { name: "Driver comparison" })).toBeVisible();

  await page.getByRole("button", { name: "Analytics" }).click();
  await expect(page.getByRole("heading", { name: "Fleet analytics" })).toBeVisible();
  const range = page.getByRole("combobox", { name: "Analytics time range" });
  const configResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/config") &&
      response.request().method() === "PATCH",
  );
  const analyticsResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/analytics?range=30d") &&
      response.request().method() === "GET",
  );
  await range.selectOption("30d");
  changedConfig = true;
  expect((await configResponse).ok()).toBeTruthy();
  expect((await analyticsResponse).ok()).toBeTruthy();
  await expect(page.getByRole("heading", { name: "Fleet usage" })).toBeVisible();
  await expect(page.locator(".chart-column").first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Fleet overview" })).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Analytics time range" })).toHaveValue("30d");

  await page.locator(".side-nav").getByRole("button", { name: /^Alerts/ }).click();
  await expect(page.getByText("In-app demo alert inbox.")).toBeVisible();
});
