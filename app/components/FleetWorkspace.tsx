"use client";

import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Fuel,
  Gauge,
  LayoutDashboard,
  MapPinned,
  Menu,
  Route,
  Search,
  Shield,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { routeFixtures } from "../../data/route-fixtures";
import type {
  AnalyticsRange,
  FleetAnalytics,
  FleetDashboardData,
  FleetDriver,
  FleetEvent,
  FleetMaintenance,
  FleetTrip,
  FleetVehicle,
  VehicleState,
} from "../../lib/contracts";

type View =
  | "Overview"
  | "Vehicles"
  | "Trips"
  | "Safety"
  | "Maintenance"
  | "Drivers"
  | "Analytics"
  | "Alerts";

const navigation = [
  { label: "Overview" as const, icon: LayoutDashboard },
  { label: "Vehicles" as const, icon: Truck },
  { label: "Trips" as const, icon: MapPinned },
  { label: "Safety" as const, icon: Shield },
  { label: "Maintenance" as const, icon: Wrench },
  { label: "Drivers" as const, icon: Gauge },
  { label: "Analytics" as const, icon: Activity },
];

const rangeOptions: Array<{ value: AnalyticsRange; label: string }> = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
  } & T;
  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed (${response.status}).`);
  }
  return payload;
}

export default function FleetWorkspace() {
  const [activeView, setActiveView] = useState<View>("Overview");
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [dashboard, setDashboard] = useState<FleetDashboardData | null>(null);
  const [analytics, setAnalytics] = useState<FleetAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [selectedTripId, setSelectedTripId] = useState("");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [toast, setToast] = useState("");
  const configLoaded = useRef(false);

  const loadDashboard = useCallback(
    async (showLoading = false) => {
      if (showLoading) setLoading(true);
      setError("");
      try {
        const next = await requestJson<FleetDashboardData>(
          `/api/dashboard?range=${range}`,
        );
        setDashboard(next);
        if (!configLoaded.current) {
          configLoaded.current = true;
          setRange(next.config.analyticsRange);
        }
        setSelectedVehicleId((current) =>
          current && next.vehicles.some((vehicle) => vehicle._id === current)
            ? current
            : next.vehicles[0]?._id ?? "",
        );
        setSelectedTripId((current) =>
          current && next.trips.some((trip) => trip._id === current)
            ? current
            : next.trips[0]?._id ?? "",
        );
        setSelectedEventId((current) =>
          current && next.events.some((event) => event._id === current)
            ? current
            : next.events.find((event) => event.status !== "resolved")?._id ??
              next.events[0]?._id ??
              "",
        );
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load fleet data.",
        );
      } finally {
        setLoading(false);
      }
    },
    [range],
  );

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) void loadDashboard(true);
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [loadDashboard]);

  useEffect(() => {
    if (activeView !== "Analytics") return;
    let active = true;
    const timer = window.setTimeout(() => {
      requestJson<FleetAnalytics>(`/api/analytics?range=${range}`)
        .then((result) => {
          if (active) {
            setAnalytics(result);
            setAnalyticsError("");
          }
        })
        .catch((caught: unknown) => {
          if (active) {
            setAnalyticsError(
              caught instanceof Error ? caught.message : "Could not load analytics.",
            );
          }
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [activeView, range]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const changeRange = async (value: AnalyticsRange) => {
    setRange(value);
    try {
      await requestJson("/api/config", {
        method: "PATCH",
        body: JSON.stringify({ analyticsRange: value }),
      });
      setDashboard((current) =>
        current ? { ...current, config: { ...current.config, analyticsRange: value } } : current,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save this view.");
    }
  };

  const runMutation = async (action: () => Promise<unknown>, message: string) => {
    setError("");
    try {
      await action();
      await loadDashboard();
      setToast(message);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The action could not be completed.",
      );
    }
  };

  const setVehicleState = (vehicleId: string, state: VehicleState) =>
    runMutation(
      () =>
        requestJson(`/api/vehicles/${vehicleId}`, {
          method: "PATCH",
          body: JSON.stringify({ state }),
        }),
      "Vehicle status updated.",
    );

  const setEventStatus = (eventId: string, status: "acknowledged" | "resolved") =>
    runMutation(
      () =>
        requestJson(`/api/events/${eventId}`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }),
      status === "resolved" ? "Safety event resolved." : "Safety event acknowledged.",
    );

  const setMaintenanceStatus = (
    maintenanceId: string,
    status: "in_progress" | "completed",
  ) =>
    runMutation(
      () =>
        requestJson(`/api/maintenance/${maintenanceId}`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }),
      status === "completed" ? "Work order marked complete." : "Work order started.",
    );

  const scheduleMaintenance = async (input: {
    vehicleId: string;
    kind: FleetMaintenance["kind"];
    priority: FleetMaintenance["priority"];
    dueAt: string;
    odometerMiles: number;
    description: string;
    assignedTo: string;
  }) => {
    await runMutation(
      () =>
        requestJson("/api/maintenance", {
          method: "POST",
          body: JSON.stringify(input),
        }),
      "Maintenance work order scheduled.",
    );
  };

  const selectView = (view: View) => {
    setActiveView(view);
    setMobileNavOpen(false);
  };

  if (loading && !dashboard) {
    return <LoadingScreen />;
  }

  const viewLabel: View = activeView;
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date("2026-12-05T12:00:00.000Z"));

  return (
    <div className="app-shell">
      {mobileNavOpen && (
        <button
          aria-label="Close navigation overlay"
          className="nav-scrim"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">s</div>
          <div>
            <div className="brand-name">fleet ops</div>
            <div className="brand-caption">reference workspace</div>
          </div>
          <button
            aria-label="Close navigation"
            className="icon-button mobile-close"
            onClick={() => setMobileNavOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">N</span>
          <span className="workspace-copy">
            <strong>{dashboard?.config.organization ?? "Northstar Logistics"}</strong>
            <small>Demo fleet · {dashboard?.summary.vehicleCount ?? 24} assets</small>
          </span>
          <ChevronDown size={15} />
        </div>
        <div className="nav-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Fleet workspace">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              aria-current={activeView === label ? "page" : undefined}
              className={`nav-item ${activeView === label ? "active" : ""}`}
              key={label}
              onClick={() => selectView(label)}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Safety" &&
                dashboard?.summary.openEvents !== undefined &&
                dashboard.summary.openEvents > 0 && (
                  <span className="nav-count">{dashboard.summary.openEvents}</span>
                )}
            </button>
          ))}
          <button className={`nav-item ${activeView === "Alerts" ? "active" : ""}`} onClick={() => selectView("Alerts")}>
            <Bell size={17} strokeWidth={1.8} />
            <span>Alerts</span>
            {dashboard?.summary.openEvents ? (
              <span className="nav-count">{dashboard.summary.openEvents}</span>
            ) : null}
          </button>
        </nav>
        <div className="nav-section-label nav-section-bottom">MANAGE</div>
        <button
          className="nav-item"
          onClick={() => {
            setToast("Workspace settings are stored locally for this demo.");
          }}
        >
          <Activity size={17} strokeWidth={1.8} />
          <span>Settings</span>
        </button>
        <div className="sidebar-bottom">
          <div className="simulation-card">
            <span className="simulation-dot" />
            <div>
              <strong>Simulation mode</strong>
              <small>All telemetry is synthetic</small>
            </div>
          </div>
          <button className="profile-button" onClick={() => setToast("Synthetic demo operator account.")}>
            <span className="profile-avatar">JD</span>
            <span className="workspace-copy">
              <strong>Jordan Davis</strong>
              <small>Fleet manager · demo</small>
            </span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button
            aria-label="Open navigation"
            className="icon-button mobile-menu"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu size={19} />
          </button>
          <div className="breadcrumb">
            <span>Fleet</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{viewLabel}</strong>
          </div>
          <div className="topbar-actions">
            <div className="demo-pill"><span /> DEMO DATA</div>
            <button
              aria-label="Help"
              className="icon-button"
              onClick={() => setToast("This workspace uses only local synthetic fixtures.")}
            >
              <CircleHelp size={18} />
            </button>
            <button
              aria-label="Open alerts"
              className="icon-button"
              onClick={() => selectView("Alerts")}
            >
              <Bell size={18} />
              {!!dashboard?.summary.openEvents && <i className="notification-dot" />}
            </button>
            <button className="topbar-user" onClick={() => setToast("Synthetic demo operator account.")}>
              <span className="profile-avatar top-avatar">JD</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <main className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">{today.toUpperCase()}</div>
              <h1>{headingFor(activeView)}</h1>
              <p>{subtitleFor(activeView)}</p>
            </div>
            <label className="range-control">
              <CalendarDays size={14} />
              <select
                aria-label="Analytics time range"
                value={range}
                onChange={(event) => void changeRange(event.target.value as AnalyticsRange)}
              >
                {rangeOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <ChevronDown size={13} />
            </label>
          </div>

          <div className="simulation-banner">
            <AlertTriangle size={16} />
            <span>
              <strong>Simulation environment.</strong> Fixed demo coordinates,
              drivers, trips, and events only. No live tracking or integrations.
            </span>
            <button aria-label="Dismiss simulation notice" onClick={(event) => event.currentTarget.parentElement?.remove()}>
              ×
            </button>
          </div>

          {error && (
            <ErrorBanner
              message={error}
              onRetry={() => void loadDashboard(true)}
              onDismiss={() => setError("")}
            />
          )}

          {!dashboard ? (
            <EmptyState
              icon={<Truck size={20} />}
              title="Fleet data is not available"
              description="Check that local MongoDB is running and the demo seed has been applied."
              action={<button className="button button-primary" onClick={() => void loadDashboard(true)}>Retry</button>}
            />
          ) : (
            <ViewContent
              activeView={activeView}
              dashboard={dashboard}
              analytics={analytics}
              analyticsError={analyticsError}
              onRetryAnalytics={() => {
                setAnalyticsError("");
                requestJson<FleetAnalytics>(`/api/analytics?range=${range}`)
                  .then(setAnalytics)
                  .catch((caught: unknown) =>
                    setAnalyticsError(caught instanceof Error ? caught.message : "Could not load analytics."),
                  );
              }}
              selectedVehicleId={selectedVehicleId}
              setSelectedVehicleId={setSelectedVehicleId}
              selectedTripId={selectedTripId}
              setSelectedTripId={setSelectedTripId}
              selectedEventId={selectedEventId}
              setSelectedEventId={setSelectedEventId}
              onVehicleState={setVehicleState}
              onEventStatus={setEventStatus}
              onMaintenanceStatus={setMaintenanceStatus}
              onScheduleMaintenance={scheduleMaintenance}
              onSuccess={setToast}
              onError={setError}
              loading={loading}
            />
          )}

          <footer className="page-footer">
            <span>Telemetry shown is simulated and for demonstration only.</span>
            <span>{dashboard?.config.organization ?? "Northstar Logistics"} · Local fleet reference</span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast-message" role="status">
          <Check size={15} />
          {toast}
          <button aria-label="Dismiss message" onClick={() => setToast("")}><X size={14} /></button>
        </div>
      )}
    </div>
  );
}

function ViewContent({
  activeView,
  dashboard,
  analytics,
  analyticsError,
  onRetryAnalytics,
  selectedVehicleId,
  setSelectedVehicleId,
  selectedTripId,
  setSelectedTripId,
  selectedEventId,
  setSelectedEventId,
  onVehicleState,
  onEventStatus,
  onMaintenanceStatus,
  onScheduleMaintenance,
  onSuccess,
  onError,
  loading,
}: {
  activeView: View;
  dashboard: FleetDashboardData;
  analytics: FleetAnalytics | null;
  analyticsError: string;
  onRetryAnalytics: () => void;
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  selectedTripId: string;
  setSelectedTripId: (id: string) => void;
  selectedEventId: string;
  setSelectedEventId: (id: string) => void;
  onVehicleState: (id: string, state: VehicleState) => void;
  onEventStatus: (id: string, status: "acknowledged" | "resolved") => void;
  onMaintenanceStatus: (id: string, status: "in_progress" | "completed") => void;
  onScheduleMaintenance: (input: {
    vehicleId: string;
    kind: FleetMaintenance["kind"];
    priority: FleetMaintenance["priority"];
    dueAt: string;
    odometerMiles: number;
    description: string;
    assignedTo: string;
  }) => Promise<void>;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  loading: boolean;
}) {
  switch (activeView) {
    case "Overview":
      return (
        <OverviewView
          dashboard={dashboard}
          selectedVehicleId={selectedVehicleId}
          setSelectedVehicleId={setSelectedVehicleId}
          selectedTripId={selectedTripId}
          setSelectedTripId={setSelectedTripId}
          selectedEventId={selectedEventId}
          setSelectedEventId={setSelectedEventId}
          onEventStatus={onEventStatus}
          onVehicleState={onVehicleState}
        />
      );
    case "Vehicles":
      return (
        <VehiclesView
          vehicles={dashboard.vehicles}
          drivers={dashboard.drivers}
          selectedVehicleId={selectedVehicleId}
          setSelectedVehicleId={setSelectedVehicleId}
          onVehicleState={onVehicleState}
        />
      );
    case "Trips":
      return (
        <TripsView
          trips={dashboard.trips}
          vehicles={dashboard.vehicles}
          drivers={dashboard.drivers}
          selectedTripId={selectedTripId}
          setSelectedTripId={setSelectedTripId}
          onSuccess={onSuccess}
          onError={onError}
        />
      );
    case "Safety":
      return (
        <SafetyView
          events={dashboard.events}
          vehicles={dashboard.vehicles}
          drivers={dashboard.drivers}
          selectedEventId={selectedEventId}
          setSelectedEventId={setSelectedEventId}
          onEventStatus={onEventStatus}
        />
      );
    case "Maintenance":
      return (
        <MaintenanceView
          maintenance={dashboard.maintenance}
          vehicles={dashboard.vehicles}
          onStatusChange={onMaintenanceStatus}
          onSchedule={onScheduleMaintenance}
        />
      );
    case "Drivers":
      return <DriversView drivers={dashboard.drivers} />;
    case "Analytics":
      return (
        <AnalyticsView
          analytics={analytics}
          error={analyticsError}
          onRetry={onRetryAnalytics}
          loading={loading && !analytics}
        />
      );
    case "Alerts":
      return (
        <AlertsView
          events={dashboard.events}
          vehicles={dashboard.vehicles}
          drivers={dashboard.drivers}
          selectedEventId={selectedEventId}
          setSelectedEventId={setSelectedEventId}
          onEventStatus={onEventStatus}
        />
      );
  }
}

function OverviewView({
  dashboard,
  selectedVehicleId,
  setSelectedVehicleId,
  selectedTripId,
  setSelectedTripId,
  selectedEventId,
  setSelectedEventId,
  onEventStatus,
  onVehicleState,
}: {
  dashboard: FleetDashboardData;
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  selectedTripId: string;
  setSelectedTripId: (id: string) => void;
  selectedEventId: string;
  setSelectedEventId: (id: string) => void;
  onEventStatus: (id: string, status: "acknowledged" | "resolved") => void;
  onVehicleState: (id: string, state: VehicleState) => void;
}) {
  const openEvents = dashboard.events.filter((event) => event.status !== "resolved");
  const trips = dashboard.trips.slice(0, 5);
  return (
    <>
      <MetricGrid summary={dashboard.summary} />
      <div className="overview-map-grid">
        <FleetMap
          vehicles={dashboard.vehicles}
          selectedVehicleId={selectedVehicleId}
          onSelect={setSelectedVehicleId}
        />
        <VehicleList
          vehicles={dashboard.vehicles}
          drivers={dashboard.drivers}
          selectedVehicleId={selectedVehicleId}
          onSelect={setSelectedVehicleId}
          compact
        />
      </div>
      {selectedVehicleId && (
        <VehicleDetail
          vehicle={dashboard.vehicles.find((vehicle) => vehicle._id === selectedVehicleId)}
          drivers={dashboard.drivers}
          onStateChange={onVehicleState}
          compact
        />
      )}
      <div className="overview-bottom-grid">
        <article className="panel">
          <PanelHeading
            title="Recent trips"
            description="Deterministic route history · simulated"
            action={<span className="panel-count">{dashboard.trips.length} trips in range</span>}
          />
          <TripTable
            trips={trips}
            vehicles={dashboard.vehicles}
            drivers={dashboard.drivers}
            selectedTripId={selectedTripId}
            onSelect={setSelectedTripId}
            compact
          />
        </article>
        <SafetyView
          events={openEvents.slice(0, 5)}
          vehicles={dashboard.vehicles}
          drivers={dashboard.drivers}
          selectedEventId={selectedEventId}
          setSelectedEventId={setSelectedEventId}
          onEventStatus={onEventStatus}
          compact
        />
      </div>
    </>
  );
}

function VehiclesView({
  vehicles,
  drivers,
  selectedVehicleId,
  setSelectedVehicleId,
  onVehicleState,
}: {
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  onVehicleState: (id: string, state: VehicleState) => void;
}) {
  return (
    <>
      <div className="section-summary-row">
        <div><strong>{vehicles.length}</strong><span>assets in fleet</span></div>
        <div><strong>{vehicles.filter((vehicle) => vehicle.state === "active").length}</strong><span>active</span></div>
        <div><strong>{vehicles.filter((vehicle) => vehicle.state === "maintenance").length}</strong><span>in maintenance</span></div>
        <div><strong>{vehicles.filter((vehicle) => vehicle.state === "out_of_service").length}</strong><span>out of service</span></div>
      </div>
      <div className="overview-map-grid full-map-grid">
        <FleetMap vehicles={vehicles} selectedVehicleId={selectedVehicleId} onSelect={setSelectedVehicleId} />
        <VehicleList
          vehicles={vehicles}
          drivers={drivers}
          selectedVehicleId={selectedVehicleId}
          onSelect={setSelectedVehicleId}
          onStateChange={onVehicleState}
          searchable
        />
      </div>
      <VehicleDetail
        vehicle={vehicles.find((vehicle) => vehicle._id === selectedVehicleId)}
        drivers={drivers}
        onStateChange={onVehicleState}
      />
    </>
  );
}

function TripsView({
  trips,
  vehicles,
  drivers,
  selectedTripId,
  setSelectedTripId,
  onSuccess,
  onError,
}: {
  trips: FleetTrip[];
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  selectedTripId: string;
  setSelectedTripId: (id: string) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}) {
  const selectedTrip = trips.find((trip) => trip._id === selectedTripId) ?? trips[0];
  return (
    <>
      <RoutePlanner vehicles={vehicles} onSuccess={onSuccess} onError={onError} />
      <div className="panel trip-workspace">
        <PanelHeading
          title="Trip history"
          description="Fixed trip records generated from local route fixtures"
          action={<span className="panel-count">{trips.length} trips</span>}
        />
        <div className="trip-view-grid">
          <div className="trip-list-area">
            <TripTable
              trips={trips}
              vehicles={vehicles}
              drivers={drivers}
              selectedTripId={selectedTrip?._id ?? ""}
              onSelect={setSelectedTripId}
            />
            {!trips.length && (
              <EmptyState
                icon={<Route size={19} />}
                title="No trips for this range"
                description="Choose a wider time range to browse the seeded trip history."
              />
            )}
          </div>
          {selectedTrip ? (
            <TripDetail trip={selectedTrip} vehicles={vehicles} drivers={drivers} />
          ) : (
            <div className="trip-empty-detail">Select a trip to see its route timeline.</div>
          )}
        </div>
      </div>
    </>
  );
}

function SafetyView({
  events,
  vehicles,
  drivers,
  selectedEventId,
  setSelectedEventId,
  onEventStatus,
  compact = false,
}: {
  events: FleetEvent[];
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  selectedEventId: string;
  setSelectedEventId: (id: string) => void;
  onEventStatus: (id: string, status: "acknowledged" | "resolved") => void;
  compact?: boolean;
}) {
  const [filter, setFilter] = useState<"all" | "open" | "acknowledged" | "resolved">("all");
  const filtered = compact
    ? events.filter((event) => event.status !== "resolved")
    : events.filter((event) => filter === "all" || event.status === filter);
  const selected = filtered.find((event) => event._id === selectedEventId) ?? filtered[0];
  return (
    <section className={`panel safety-panel ${compact ? "safety-panel-compact" : ""}`}>
      <PanelHeading
        title={compact ? "Safety events" : "Safety event inbox"}
        description={compact ? "Review recent fleet alerts" : "Review event details and update local status"}
        action={!compact ? (
          <label className="filter-select">
            <span className="sr-only">Filter safety events</span>
            <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
              <option value="all">All events</option>
              <option value="open">Open</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
            <ChevronDown size={13} />
          </label>
        ) : <span className="panel-count">{events.length} open</span>}
      />
      <div className={`safety-content ${compact ? "safety-content-compact" : ""}`}>
        <div className="event-list">
          {filtered.map((event) => {
            const vehicle = vehicles.find((candidate) => candidate._id === event.vehicleId);
            const driver = drivers.find((candidate) => candidate._id === event.driverId);
            return (
              <button
                aria-pressed={selected?._id === event._id}
                className={`event-row ${selected?._id === event._id ? "event-selected" : ""}`}
                key={event._id}
                onClick={() => setSelectedEventId(event._id)}
              >
                <EventIcon type={event.type} />
                <span className="event-row-copy">
                  <strong>{event.summary}</strong>
                  <small>{vehicle ? `Unit ${vehicle.unit}` : event.vehicleId} · {driver?.name ?? "Unassigned"}</small>
                  <small>{formatDate(event.occurredAt)}</small>
                </span>
                <span className={`severity-badge ${event.severity}`}>{event.severity}</span>
                <span className={`status-badge ${event.status}`}>{labelForStatus(event.status)}</span>
              </button>
            );
          })}
          {!filtered.length && (
            <EmptyState
              icon={<Shield size={18} />}
              title="No matching safety events"
              description="Try another status filter or check back after the next demo refresh."
            />
          )}
        </div>
        {selected ? (
          <EventDetail
            event={selected}
            vehicle={vehicles.find((vehicle) => vehicle._id === selected.vehicleId)}
            driver={drivers.find((driver) => driver._id === selected.driverId)}
            onStatus={onEventStatus}
            compact={compact}
          />
        ) : (
          <div className="event-detail-empty">Select an event to review its details.</div>
        )}
      </div>
    </section>
  );
}

function AlertsView({
  events,
  vehicles,
  drivers,
  selectedEventId,
  setSelectedEventId,
  onEventStatus,
}: {
  events: FleetEvent[];
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  selectedEventId: string;
  setSelectedEventId: (id: string) => void;
  onEventStatus: (id: string, status: "acknowledged" | "resolved") => void;
}) {
  const active = events.filter((event) => event.status !== "resolved");
  return (
    <>
      <div className="notification-note">
        <Bell size={16} />
        <span><strong>In-app demo alert inbox.</strong> Actions update local records only; no messages or notifications are sent.</span>
      </div>
      <SafetyView
        events={active}
        vehicles={vehicles}
        drivers={drivers}
        selectedEventId={selectedEventId}
        setSelectedEventId={setSelectedEventId}
        onEventStatus={onEventStatus}
      />
    </>
  );
}

function MaintenanceView({
  maintenance,
  vehicles,
  onSchedule,
  onStatusChange,
}: {
  maintenance: FleetMaintenance[];
  vehicles: FleetVehicle[];
  onStatusChange: (id: string, status: "in_progress" | "completed") => void;
  onSchedule: (input: {
    vehicleId: string;
    kind: FleetMaintenance["kind"];
    priority: FleetMaintenance["priority"];
    dueAt: string;
    odometerMiles: number;
    description: string;
    assignedTo: string;
  }) => Promise<void>;
}) {
  const due = maintenance.filter((item) => item.status === "due" || item.status === "in_progress").length;
  return (
    <>
      <div className="section-summary-row">
        <div><strong>{maintenance.length}</strong><span>work orders</span></div>
        <div><strong>{due}</strong><span>due or in progress</span></div>
        <div><strong>{maintenance.filter((item) => item.status === "scheduled").length}</strong><span>scheduled</span></div>
        <div><strong>{maintenance.filter((item) => item.status === "completed").length}</strong><span>completed</span></div>
      </div>
      <div className="maintenance-workspace">
        <MaintenanceForm vehicles={vehicles} onSchedule={onSchedule} />
        <article className="panel maintenance-list-panel">
          <PanelHeading
            title="Maintenance schedule"
            description="Demo service intervals and local work orders"
            action={<span className="panel-count">{maintenance.length} records</span>}
          />
          <MaintenanceTable
            maintenance={maintenance}
            vehicles={vehicles}
            onStatusChange={onStatusChange}
          />
        </article>
      </div>
    </>
  );
}

function DriversView({ drivers }: { drivers: FleetDriver[] }) {
  const [search, setSearch] = useState("");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const filteredDrivers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return drivers.filter(
      (driver) =>
        !query ||
        driver.name.toLowerCase().includes(query) ||
        driver.team.toLowerCase().includes(query),
    );
  }, [drivers, search]);

  const toggleCompare = (id: string) => {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      if (current.length >= 2) return [current[1], id];
      return [...current, id];
    });
  };
  const compared = compareIds
    .map((id) => drivers.find((driver) => driver._id === id))
    .filter((driver): driver is FleetDriver => !!driver);

  return (
    <>
      <div className="section-title-row">
        <div>
          <h2>Driver safety scores</h2>
          <p>Illustrative scores from fixed demo trips · no real driver records</p>
        </div>
        <label className="search-control">
          <Search size={15} />
          <input
            aria-label="Search drivers"
            placeholder="Search drivers or teams"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      {compared.length === 2 && <DriverComparison drivers={compared} onClear={() => setCompareIds([])} />}
      <div className="driver-grid">
        {filteredDrivers.map((driver, index) => {
          const selected = compareIds.includes(driver._id);
          return (
            <button
              className={`driver-card ${selected ? "driver-card-selected" : ""}`}
              key={driver._id}
              onClick={() => toggleCompare(driver._id)}
              aria-pressed={selected}
            >
              <div className="driver-card-top">
                <span className={`driver-avatar ${driver.avatarTone}`}>{driver.initials}</span>
                <span className="driver-rank">#{index + 1}</span>
                <span className={`duty-badge ${driver.status}`}>{driver.status === "on_duty" ? "On duty" : "Off duty"}</span>
              </div>
              <strong className="driver-name">{driver.name}</strong>
              <span className="driver-role">{driver.role} · {driver.team}</span>
              <div className="driver-score-row">
                <span className="driver-score">{driver.safetyScore}<small>/100</small></span>
                <span className={`score-trend ${driver.scoreTrend >= 0 ? "up" : "down"}`}>
                  {driver.scoreTrend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                  {Math.abs(driver.scoreTrend)} pts
                </span>
              </div>
              <div className="score-track"><i style={{ width: `${driver.safetyScore}%` }} /></div>
              <div className="driver-stat-grid">
                <span><strong>{driver.milesDriven.toLocaleString()}</strong><small>miles</small></span>
                <span><strong>{driver.tripsCompleted}</strong><small>trips</small></span>
                <span><strong>{driver.harshBraking + driver.speedingEvents}</strong><small>events</small></span>
              </div>
              <span className="compare-prompt">{selected ? "Selected to compare" : "Select to compare"}</span>
            </button>
          );
        })}
      </div>
      {!filteredDrivers.length && (
        <EmptyState icon={<Search size={19} />} title="No drivers found" description="Try a different name or team." />
      )}
      <p className="below-note">Scores are synthetic reference values, not an evaluation of real drivers.</p>
    </>
  );
}

function AnalyticsView({
  analytics,
  error,
  onRetry,
  loading,
}: {
  analytics: FleetAnalytics | null;
  error: string;
  onRetry: () => void;
  loading: boolean;
}) {
  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }
  if (loading && !analytics) return <LoadingState />;
  if (!analytics) {
    return <EmptyState icon={<Activity size={20} />} title="Analytics unavailable" description="Retry to load the local demo report." action={<button className="button" onClick={onRetry}>Retry</button>} />;
  }

  const buckets = aggregateSeries(analytics.series);
  const maxMiles = Math.max(1, ...buckets.map((bucket) => bucket.miles));
  const eventLabels: Record<string, string> = {
    harsh_braking: "Harsh braking",
    speeding: "Speed threshold",
    seatbelt: "Seatbelt reminder",
    camera_obstruction: "Device health",
  };

  return (
    <>
      <MetricGrid
        summary={{
          vehicleCount: 0,
          activeVehicles: 0,
          idleVehicles: 0,
          milesDriven: analytics.summary.miles,
          safetyScore: analytics.summary.averageSafetyScore,
          fuelPercentAverage: analytics.summary.fuelPercentAverage,
          fuelEfficiencyMpg: analytics.summary.estimatedMpg,
          openEvents: analytics.summary.trips,
          dueMaintenance: 0,
        }}
        analytics
      />
      <div className="analytics-grid">
        <article className="panel analytics-chart-panel">
          <PanelHeading title="Fleet usage" description="Synthetic miles and trips by time bucket" action={<span className="panel-count">{rangeLabel(analytics.range)}</span>} />
          {buckets.length ? (
            <div className="usage-chart" role="img" aria-label="Miles driven chart">
              <div className="chart-y-labels"><span>{Math.ceil(maxMiles / 100) * 100}</span><span>{Math.ceil(maxMiles / 200) * 100}</span><span>0</span></div>
              <div className="chart-plot">
                <div className="chart-gridline line-one" />
                <div className="chart-gridline line-two" />
                <div className="chart-gridline line-three" />
                {buckets.map((bucket) => (
                  <div className="chart-column" key={bucket.label}>
                    <div className="chart-bar-wrap">
                      <i style={{ height: `${Math.max(3, (bucket.miles / maxMiles) * 100)}%` }} title={`${bucket.miles} miles`} />
                    </div>
                    <span>{bucket.label}</span>
                    <small>{bucket.trips} trips</small>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState icon={<Activity size={18} />} title="No trips in this range" description="Try a wider analytics range." />
          )}
          <div className="chart-legend"><i /> Miles driven <span>Trip totals from local fixtures</span></div>
        </article>
        <article className="panel event-analytics-panel">
          <PanelHeading title="Safety events" description="Event mix for the selected range" />
          <div className="event-type-list">
            {analytics.eventsByType.map((item) => (
              <div className="event-type-row" key={item.type}>
                <EventIcon type={item.type} />
                <span>{eventLabels[item.type] ?? item.type}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
            {!analytics.eventsByType.some((item) => item.count > 0) && (
              <div className="inline-empty">No safety events recorded in this time range.</div>
            )}
          </div>
          <div className="analytics-footnote"><Fuel size={14} /> Estimated fuel efficiency: <strong>{analytics.summary.estimatedMpg.toFixed(1)} mpg</strong></div>
        </article>
      </div>
      <article className="panel analytics-driver-panel">
        <PanelHeading title="Driver score comparison" description="Safety scores for synthetic demo drivers" action={<span className="panel-count">{analytics.drivers.length} drivers</span>} />
        <div className="driver-score-table">
          {analytics.drivers.slice(0, 6).map((driver) => (
            <div className="driver-score-row-item" key={driver._id}>
              <span className={`driver-avatar mini ${driver.avatarTone}`}>{driver.initials}</span>
              <strong>{driver.name}</strong>
              <span className="driver-team">{driver.team}</span>
              <div className="score-track"><i style={{ width: `${driver.safetyScore}%` }} /></div>
              <span className="score-number">{driver.safetyScore}</span>
            </div>
          ))}
        </div>
      </article>
      <p className="below-note">Analytics use seeded trip and event fixtures. Fuel efficiency is an illustrative demo estimate.</p>
    </>
  );
}

function MetricGrid({
  summary,
  analytics = false,
}: {
  summary: FleetDashboardData["summary"];
  analytics?: boolean;
}) {
  const cards = analytics
    ? [
        { icon: <Route size={17} />, label: "Miles driven", value: summary.milesDriven.toLocaleString(), note: "Selected date range", tone: "blue" },
        { icon: <MapPinned size={17} />, label: "Trips completed", value: summary.openEvents.toLocaleString(), note: "Seeded route history", tone: "green" },
        { icon: <Shield size={17} />, label: "Safety score", value: summary.safetyScore.toString(), suffix: "/100", note: "Fleet driver average", tone: "purple" },
        { icon: <Fuel size={17} />, label: "Fuel efficiency", value: summary.fuelEfficiencyMpg.toFixed(1), suffix: " mpg", note: `${summary.fuelPercentAverage}% average tank`, tone: "orange" },
      ]
    : [
        { icon: <Truck size={17} />, label: "Vehicles in fleet", value: summary.vehicleCount.toString(), note: `${summary.activeVehicles} active today`, tone: "blue" },
        { icon: <MapPinned size={17} />, label: "Miles driven", value: summary.milesDriven.toLocaleString(), note: "Selected time range", tone: "green" },
        { icon: <Shield size={17} />, label: "Safety score", value: summary.safetyScore.toString(), suffix: "/100", note: "Fleet average", tone: "purple" },
        { icon: <Fuel size={17} />, label: "Fuel efficiency", value: summary.fuelEfficiencyMpg.toFixed(1), suffix: " mpg", note: `${summary.fuelPercentAverage}% average tank`, tone: "orange" },
      ];

  return (
    <section aria-label="Fleet summary" className="metric-grid">
      {cards.map((card, index) => (
        <article className="metric-card" key={card.label}>
          <div className={`metric-icon ${card.tone}`}>{card.icon}</div>
          <div className="metric-copy">
            <span className="metric-label">{card.label}</span>
            <div className="metric-value">{card.value}<span>{card.suffix}</span></div>
            <span className="metric-note">{card.note}</span>
          </div>
          {index === 1 ? <ArrowUpRight className="metric-trend" size={15} /> : null}
        </article>
      ))}
    </section>
  );
}

function FleetMap({
  vehicles,
  selectedVehicleId,
  onSelect,
  route,
}: {
  vehicles: FleetVehicle[];
  selectedVehicleId: string;
  onSelect: (id: string) => void;
  route?: Array<{ latitude: number; longitude: number; label?: string }>;
}) {
  return (
    <article className="panel map-panel">
      <PanelHeading
        title="Vehicle locations"
        description="Fixed fixture coordinates · San Francisco Bay"
        action={
          <span className="map-active-pill">
            <i /> {vehicles.filter((vehicle) => vehicle.state === "active").length} active
          </span>
        }
      />
      <div className="map-placeholder fleet-map-canvas">
        <div className="map-road road-one" />
        <div className="map-road road-two" />
        <div className="map-road road-three" />
        <div className="map-road road-four" />
        <div className="map-road road-five" />
        <div className="map-road road-six" />
        <span className="map-water">SAN FRANCISCO BAY</span>
        <div className="map-label label-sf">SAN FRANCISCO</div>
        <div className="map-label label-oak">OAKLAND</div>
        <div className="map-label label-berk">BERKELEY</div>
        {route && route.length > 1 && (
          <svg aria-hidden="true" className="map-route-overlay" viewBox="0 0 1000 500" preserveAspectRatio="none">
            <polyline
              points={route.map((point) => {
                const { x, y } = mapPosition(point.latitude, point.longitude);
                return `${x * 10},${y * 5}`;
              }).join(" ")}
            />
          </svg>
        )}
        {vehicles.map((vehicle) => {
          const { x, y } = mapPosition(vehicle.location.latitude, vehicle.location.longitude);
          return (
            <button
              aria-label={`Unit ${vehicle.unit}, ${vehicle.state}, ${vehicle.location.place}`}
              aria-pressed={selectedVehicleId === vehicle._id}
              className={`vehicle-pin ${vehicle.state} ${selectedVehicleId === vehicle._id ? "pin-selected" : ""}`}
              key={vehicle._id}
              onClick={() => onSelect(vehicle._id)}
              style={{ left: `${x}%`, top: `${y}%` }}
              title={`Unit ${vehicle.unit} · ${vehicle.location.place} · simulated`}
            >
              <Truck size={13} />
            </button>
          );
        })}
        <div className="map-legend">
          <span><i className="legend-active" /> Active</span>
          <span><i className="legend-idle" /> Idle</span>
          <span><i className="legend-service" /> Service</span>
        </div>
        <div className="map-zoom" aria-label="Illustrative map controls">
          <button aria-label="Zoom in" onClick={() => undefined}>+</button>
          <button aria-label="Zoom out" onClick={() => undefined}>−</button>
        </div>
        <span className="map-fixture-tag">LOCAL DEMO MAP · NOT LIVE</span>
      </div>
    </article>
  );
}

function VehicleList({
  vehicles,
  drivers,
  selectedVehicleId,
  onSelect,
  onStateChange,
  compact = false,
  searchable = false,
}: {
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  selectedVehicleId: string;
  onSelect: (id: string) => void;
  onStateChange?: (id: string, state: VehicleState) => void;
  compact?: boolean;
  searchable?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const filtered = vehicles.filter((vehicle) => {
    const query = search.trim().toLowerCase();
    const matchesText =
      !query ||
      `${vehicle.unit} ${vehicle.makeModel} ${vehicle.location.place}`
        .toLowerCase()
        .includes(query);
    return matchesText && (stateFilter === "all" || vehicle.state === stateFilter);
  });

  return (
    <article className="panel asset-panel">
      <PanelHeading
        title={searchable ? "Fleet inventory" : "Fleet vehicles"}
        description={`${filtered.length} shown · ${vehicles.length} assets`}
        action={<span className="panel-count">{vehicles.filter((vehicle) => vehicle.state === "active").length} active</span>}
      />
      {searchable && (
        <div className="vehicle-toolbar">
          <label className="search-control">
            <Search size={14} />
            <input
              aria-label="Search vehicles"
              placeholder="Unit, model, or location"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter vehicles by status</span>
            <select value={stateFilter} onChange={(event) => setStateFilter(event.target.value)}>
              <option value="all">All states</option>
              <option value="active">Active</option>
              <option value="idle">Idle</option>
              <option value="maintenance">Maintenance</option>
              <option value="out_of_service">Out of service</option>
            </select>
            <ChevronDown size={13} />
          </label>
        </div>
      )}
      <div className={`asset-list ${compact ? "asset-list-compact" : ""}`}>
        {filtered.map((vehicle) => {
          const driver = drivers.find((candidate) => candidate._id === vehicle.driverId);
          return (
            <div
              aria-pressed={selectedVehicleId === vehicle._id}
              className={`asset-row ${selectedVehicleId === vehicle._id ? "asset-row-selected" : ""}`}
              key={vehicle._id}
              onClick={() => onSelect(vehicle._id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") onSelect(vehicle._id);
              }}
              role="button"
              tabIndex={0}
            >
              <span className={`vehicle-avatar ${toneForState(vehicle.state)}`}>{typeInitials(vehicle.vehicleType)}</span>
              <span className="asset-details">
                <strong>Unit {vehicle.unit} <small>{vehicle.year}</small></strong>
                <span>{vehicle.makeModel}</span>
                <small>{vehicle.location.place}{driver ? ` · ${driver.name}` : ""}</small>
              </span>
              {onStateChange ? (
                <label className="asset-state-select" onClick={(event) => event.stopPropagation()}>
                  <span className="sr-only">Update unit {vehicle.unit} status</span>
                  <select
                    value={vehicle.state}
                    onChange={(event) => onStateChange(vehicle._id, event.target.value as VehicleState)}
                  >
                    <option value="active">Active</option>
                    <option value="idle">Idle</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="out_of_service">Out of service</option>
                  </select>
                  <ChevronDown size={12} />
                </label>
              ) : (
                <span className={`asset-state ${toneForState(vehicle.state)}`}>
                  <i />{labelForVehicleState(vehicle.state)}
                </span>
              )}
            </div>
          );
        })}
        {!filtered.length && (
          <EmptyState icon={<Truck size={18} />} title="No vehicles match" description="Clear the search or choose another state." />
        )}
      </div>
      {compact && <div className="asset-list-footnote">All locations are static demo coordinates.</div>}
    </article>
  );
}

function VehicleDetail({
  vehicle,
  drivers,
  onStateChange,
  compact = false,
}: {
  vehicle?: FleetVehicle;
  drivers: FleetDriver[];
  onStateChange: (id: string, state: VehicleState) => void;
  compact?: boolean;
}) {
  if (!vehicle) return null;
  const driver = drivers.find((candidate) => candidate._id === vehicle.driverId);
  return (
    <article className={`panel vehicle-detail-panel ${compact ? "vehicle-detail-compact" : ""}`}>
      <div className="vehicle-detail-main">
        <span className={`vehicle-avatar large ${toneForState(vehicle.state)}`}>{typeInitials(vehicle.vehicleType)}</span>
        <div>
          <div className="detail-eyebrow">SELECTED VEHICLE</div>
          <h2>Unit {vehicle.unit} <span>{vehicle.year} {vehicle.makeModel}</span></h2>
          <p><MapPinned size={13} /> {vehicle.location.place} <i /> Fixed demo coordinate</p>
        </div>
      </div>
      <div className="vehicle-detail-stats">
        <div><span>Assigned driver</span><strong>{driver?.name ?? "Unassigned"}</strong></div>
        <div><span>Fuel level</span><strong>{vehicle.fuelPercent}%</strong></div>
        <div><span>Odometer</span><strong>{vehicle.odometerMiles.toLocaleString()} mi</strong></div>
        <div><span>Usage today</span><strong>{vehicle.utilizationHours.toFixed(1)} hrs</strong></div>
      </div>
      {!compact && (
        <label className="detail-state-control">
          <span>Vehicle state</span>
          <span className="asset-state-select">
            <select value={vehicle.state} onChange={(event) => onStateChange(vehicle._id, event.target.value as VehicleState)}>
              <option value="active">Active</option>
              <option value="idle">Idle</option>
              <option value="maintenance">Maintenance</option>
              <option value="out_of_service">Out of service</option>
            </select>
            <ChevronDown size={12} />
          </span>
        </label>
      )}
    </article>
  );
}

function TripTable({
  trips,
  vehicles,
  drivers,
  selectedTripId,
  onSelect,
  compact = false,
}: {
  trips: FleetTrip[];
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  selectedTripId: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <div className={`table-scroll ${compact ? "table-scroll-compact" : ""}`}>
      <table className="data-table trip-table">
        <thead>
          <tr>
            <th>Route</th>
            <th>Vehicle / driver</th>
            <th>Started</th>
            <th>Distance</th>
            <th>Safety</th>
          </tr>
        </thead>
        <tbody>
          {trips.map((trip) => {
            const vehicle = vehicles.find((candidate) => candidate._id === trip.vehicleId);
            const driver = drivers.find((candidate) => candidate._id === trip.driverId);
            return (
              <tr
                aria-selected={trip._id === selectedTripId}
                className={trip._id === selectedTripId ? "selected-row" : ""}
                key={trip._id}
                onClick={() => onSelect(trip._id)}
              >
                <td><strong>{trip.origin.split(",")[0]} <ArrowRight size={12} /> {trip.destination.split(",")[0]}</strong><small>{trip.durationMinutes} min · {trip.stops} stops</small></td>
                <td><strong>{vehicle ? `Unit ${vehicle.unit}` : "Unknown"}</strong><small>{driver?.name ?? "Unassigned"}</small></td>
                <td>{formatDate(trip.startedAt)}</td>
                <td>{trip.distanceMiles.toFixed(1)} mi</td>
                <td><span className={`trip-event-count ${trip.safetyEvents ? "has-events" : ""}`}>{trip.safetyEvents || "—"}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TripDetail({
  trip,
  vehicles,
  drivers,
}: {
  trip: FleetTrip;
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
}) {
  const vehicle = vehicles.find((candidate) => candidate._id === trip.vehicleId);
  const driver = drivers.find((candidate) => candidate._id === trip.driverId);
  const fixture = routeFixtures.find((candidate) => candidate.id === trip.routeFixtureId);
  return (
    <aside className="trip-detail-panel">
      <div className="trip-detail-top">
        <div>
          <span className="detail-eyebrow">TRIP DETAILS</span>
          <h3>{trip.origin.split(",")[0]} <ArrowRight size={14} /> {trip.destination.split(",")[0]}</h3>
        </div>
        <span className={`trip-state ${trip.state}`}>{trip.state === "in_progress" ? "In progress" : "Completed"}</span>
      </div>
      {fixture && (
        <div className="trip-mini-map">
          <RoutePreviewLine points={fixture.waypoints} />
          <span>{fixture.name}</span>
          <small>Local route fixture · no external maps</small>
        </div>
      )}
      <div className="trip-stats-grid">
        <div><strong>{trip.distanceMiles.toFixed(1)} mi</strong><span>Distance</span></div>
        <div><strong>{trip.durationMinutes} min</strong><span>Duration</span></div>
        <div><strong>{trip.stops}</strong><span>Stops</span></div>
        <div><strong>{trip.safetyEvents}</strong><span>Safety events</span></div>
      </div>
      <div className="trip-timeline">
        <div className="timeline-entry">
          <i className="timeline-start" />
          <span><strong>Trip started</strong><small>{formatDate(trip.startedAt)}</small><small>{trip.origin}</small></span>
        </div>
        <div className="timeline-entry">
          <i className="timeline-stop" />
          <span><strong>{trip.stops} delivery / service stops</strong><small>Stops are summarized synthetic fixtures</small></span>
        </div>
        <div className="timeline-entry">
          <i className="timeline-end" />
          <span><strong>{trip.state === "in_progress" ? "Current fixture endpoint" : "Trip completed"}</strong><small>{formatDate(trip.endedAt)}</small><small>{trip.destination}</small></span>
        </div>
      </div>
      <div className="trip-driver-card">
        <span className={`driver-avatar mini ${driver?.avatarTone ?? "blue"}`}>{driver?.initials ?? "—"}</span>
        <span><strong>{driver?.name ?? "Unassigned driver"}</strong><small>{vehicle ? `Unit ${vehicle.unit} · ${vehicle.makeModel}` : trip.vehicleId}</small></span>
      </div>
      <p className="below-note">Trip path and timestamps are deterministic demo data, not recorded vehicle history.</p>
    </aside>
  );
}

function RoutePlanner({
  vehicles,
  onSuccess,
  onError,
}: {
  vehicles: FleetVehicle[];
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}) {
  const [routeId, setRouteId] = useState(routeFixtures[0]?.id ?? "");
  const [vehicleId, setVehicleId] = useState("");
  const [preview, setPreview] = useState<(typeof routeFixtures)[number] | null>(null);
  const [busy, setBusy] = useState(false);
  const showPreview = async () => {
    setBusy(true);
    onError("");
    try {
      const result = await requestJson<(typeof routeFixtures)[number] & { note: string }>(
        "/api/trips/preview",
        {
          method: "POST",
          body: JSON.stringify({
            routeFixtureId: routeId,
            ...(vehicleId ? { vehicleId } : {}),
          }),
        },
      );
      setPreview(result);
      onSuccess("Local route preview loaded.");
    } catch (caught) {
      onError(caught instanceof Error ? caught.message : "Could not preview route.");
    } finally {
      setBusy(false);
    }
  };
  const selectedFixture = routeFixtures.find((fixture) => fixture.id === routeId);
  const shownRoute = preview ?? selectedFixture;

  return (
    <article className="panel route-planner">
      <div className="route-planner-copy">
        <div className="planner-icon"><Route size={18} /></div>
        <div>
          <h2>Route preview</h2>
          <p>Preview a route from the allow-listed local fixtures. Nothing is dispatched.</p>
        </div>
      </div>
      <div className="route-planner-controls">
        <label>
          <span>Local route</span>
          <select value={routeId} onChange={(event) => { setRouteId(event.target.value); setPreview(null); }}>
            {routeFixtures.map((fixture) => <option key={fixture.id} value={fixture.id}>{fixture.name}</option>)}
          </select>
          <ChevronDown size={13} />
        </label>
        <label>
          <span>Vehicle (optional)</span>
          <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)}>
            <option value="">No vehicle selected</option>
            {vehicles.map((vehicle) => <option key={vehicle._id} value={vehicle._id}>Unit {vehicle.unit} · {vehicle.makeModel}</option>)}
          </select>
          <ChevronDown size={13} />
        </label>
        <button className="button button-primary" disabled={busy || !routeId} onClick={() => void showPreview()}>
          <MapPinned size={14} /> {busy ? "Loading…" : "Preview route"}
        </button>
      </div>
      {shownRoute && (
        <div className="route-preview-result">
          <RoutePreviewLine points={shownRoute.waypoints} />
          <div className="route-preview-text">
            <strong>{shownRoute.origin} <ArrowRight size={12} /> {shownRoute.destination}</strong>
            <span>{shownRoute.distanceMiles.toFixed(1)} mi · about {shownRoute.durationMinutes} min · fixed local fixture</span>
          </div>
          <span className="fixture-only-badge">FIXTURE ONLY</span>
        </div>
      )}
    </article>
  );
}

function RoutePreviewLine({
  points,
}: {
  points: Array<{ latitude: number; longitude: number }>;
}) {
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const latitudeSpan = maxLatitude - minLatitude || 1;
  const longitudeSpan = maxLongitude - minLongitude || 1;
  const projected = points.map((point) => ({
    x: 12 + ((point.longitude - minLongitude) / longitudeSpan) * 176,
    y: 45 - ((point.latitude - minLatitude) / latitudeSpan) * 32,
  }));
  const line = projected.map((point) => `${point.x},${point.y}`).join(" ");
  const start = projected[0] ?? { x: 12, y: 45 };
  const end = projected[projected.length - 1] ?? { x: 188, y: 13 };
  return (
    <svg aria-hidden="true" className="route-line-svg" viewBox="0 0 200 56">
      <polyline points={line} />
      <circle cx={start.x} cy={start.y} r="4" />
      <circle cx={end.x} cy={end.y} r="4" />
      <title>{points.length} fixed fixture waypoints</title>
    </svg>
  );
}

function EventDetail({
  event,
  vehicle,
  driver,
  onStatus,
  compact = false,
}: {
  event: FleetEvent;
  vehicle?: FleetVehicle;
  driver?: FleetDriver;
  onStatus: (id: string, status: "acknowledged" | "resolved") => void;
  compact?: boolean;
}) {
  return (
    <aside className={`event-detail ${compact ? "event-detail-compact" : ""}`}>
      <div className="event-detail-header">
        <span className={`event-type-icon ${event.severity}`}><EventIcon type={event.type} /></span>
        <span>
          <span className={`severity-badge ${event.severity}`}>{event.severity} severity</span>
          <h3>{event.summary}</h3>
        </span>
        <span className={`status-badge ${event.status}`}>{labelForStatus(event.status)}</span>
      </div>
      <p className="event-detail-description">{event.details}</p>
      <div className="event-meta-grid">
        <div><span>Vehicle</span><strong>{vehicle ? `Unit ${vehicle.unit} · ${vehicle.makeModel}` : event.vehicleId}</strong></div>
        <div><span>Driver</span><strong>{driver?.name ?? "Unassigned"}</strong><small>Synthetic demo profile</small></div>
        <div><span>Occurred</span><strong>{formatDate(event.occurredAt)}</strong></div>
        <div><span>Location</span><strong>{event.location}</strong><small>Fixed demo label · no live location</small></div>
        {event.acknowledgedAt && <div><span>Acknowledged</span><strong>{formatDate(event.acknowledgedAt)}</strong></div>}
        {event.resolvedAt && <div><span>Resolved</span><strong>{formatDate(event.resolvedAt)}</strong></div>}
      </div>
      <div className="event-action-row">
        {event.status === "open" && (
          <button className="button button-secondary" onClick={() => onStatus(event._id, "acknowledged")}>
            <Check size={14} /> Acknowledge
          </button>
        )}
        {event.status !== "resolved" && (
          <button className="button button-primary" onClick={() => onStatus(event._id, "resolved")}>
            <CheckCheck size={14} /> Resolve event
          </button>
        )}
        {event.status === "resolved" && <span className="resolved-note"><CheckCheck size={14} /> This demo event is resolved</span>}
      </div>
      <p className="event-data-note">No video, live GPS, or external alerting is connected to this local synthetic event.</p>
    </aside>
  );
}

function MaintenanceForm({
  vehicles,
  onSchedule,
}: {
  vehicles: FleetVehicle[];
  onSchedule: (input: {
    vehicleId: string;
    kind: FleetMaintenance["kind"];
    priority: FleetMaintenance["priority"];
    dueAt: string;
    odometerMiles: number;
    description: string;
    assignedTo: string;
  }) => Promise<void>;
}) {
  const firstVehicle = vehicles[0];
  const [vehicleId, setVehicleId] = useState(firstVehicle?._id ?? "");
  const [kind, setKind] = useState<FleetMaintenance["kind"]>("oil_change");
  const [priority, setPriority] = useState<FleetMaintenance["priority"]>("normal");
  const [dueAt, setDueAt] = useState("2026-12-10");
  const [odometerMiles, setOdometerMiles] = useState(firstVehicle?.odometerMiles ?? 0);
  const [description, setDescription] = useState("Routine inspection and service");
  const [assignedTo, setAssignedTo] = useState("Northstar service bay");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!vehicleId) return;
    setBusy(true);
    try {
      await onSchedule({
        vehicleId,
        kind,
        priority,
        dueAt,
        odometerMiles: Number(odometerMiles),
        description,
        assignedTo,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel maintenance-form" onSubmit={(event) => void submit(event)}>
      <PanelHeading title="Schedule service" description="Create a local maintenance work order" />
      <div className="form-fields">
        <label><span>Vehicle</span>
          <select value={vehicleId} onChange={(event) => {
            const nextId = event.target.value;
            setVehicleId(nextId);
            setOdometerMiles(vehicles.find((vehicle) => vehicle._id === nextId)?.odometerMiles ?? 0);
          }}>
            {vehicles.map((vehicle) => <option key={vehicle._id} value={vehicle._id}>Unit {vehicle.unit} · {vehicle.makeModel}</option>)}
          </select>
        </label>
        <label><span>Service type</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as FleetMaintenance["kind"])}>
            <option value="oil_change">Oil change</option>
            <option value="tire_rotation">Tire rotation</option>
            <option value="brake_inspection">Brake inspection</option>
            <option value="scheduled_service">Scheduled service</option>
            <option value="annual_inspection">Annual inspection</option>
          </select>
        </label>
        <div className="form-two-col">
          <label><span>Due date</span><input type="date" value={dueAt} onChange={(event) => setDueAt(event.target.value)} required /></label>
          <label><span>Priority</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value as FleetMaintenance["priority"])}>
              <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option>
            </select>
          </label>
        </div>
        <label><span>Odometer (miles)</span><input type="number" min="0" max="2000000" value={odometerMiles} onChange={(event) => setOdometerMiles(Number(event.target.value))} required /></label>
        <label><span>Assigned shop</span><input maxLength={80} value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)} required /></label>
        <label><span>Work order notes</span><textarea maxLength={240} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} required /></label>
        <button className="button button-primary form-submit" type="submit" disabled={busy || !vehicles.length}>
          <CalendarDays size={14} /> {busy ? "Scheduling…" : "Schedule maintenance"}
        </button>
        <p className="form-footnote">This adds a synthetic work order to local MongoDB; no service provider is contacted.</p>
      </div>
    </form>
  );
}

function MaintenanceTable({
  maintenance,
  vehicles,
  onStatusChange,
}: {
  maintenance: FleetMaintenance[];
  vehicles: FleetVehicle[];
  onStatusChange: (id: string, status: "in_progress" | "completed") => void;
}) {
  return (
    <div className="table-scroll">
      <table className="data-table maintenance-table">
        <thead><tr><th>Vehicle</th><th>Service</th><th>Due</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {maintenance.map((item) => {
            const vehicle = vehicles.find((candidate) => candidate._id === item.vehicleId);
            return (
              <tr key={item._id}>
                <td><strong>{vehicle ? `Unit ${vehicle.unit}` : item.vehicleId}</strong><small>{vehicle?.makeModel ?? "Fleet vehicle"}</small></td>
                <td><strong>{labelForMaintenance(item.kind)}</strong><small>{item.description}</small></td>
                <td>{formatDate(item.dueAt, true)}<small>{item.odometerMiles.toLocaleString()} mi</small></td>
                <td><span className={`priority-badge ${item.priority}`}>{item.priority}</span></td>
                <td><span className={`maintenance-status ${item.status}`}>{labelForMaintenanceStatus(item.status)}</span></td>
                <td>
                  {item.status === "completed" ? (
                    <span className="completed-action"><CheckCheck size={13} /> Done</span>
                  ) : (
                    <button
                      aria-label={item.status === "in_progress" ? `Complete service for unit ${vehicle?.unit ?? ""}` : `Start service for unit ${vehicle?.unit ?? ""}`}
                      className="table-action-button"
                      onClick={() => onStatusChange(
                        item._id,
                        item.status === "in_progress" ? "completed" : "in_progress",
                      )}
                    >
                      {item.status === "in_progress" ? "Complete" : "Start"}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!maintenance.length && <EmptyState icon={<Wrench size={18} />} title="No maintenance work orders" description="Schedule the first synthetic service item." />}
    </div>
  );
}

function DriverComparison({
  drivers,
  onClear,
}: {
  drivers: FleetDriver[];
  onClear: () => void;
}) {
  return (
    <article className="panel comparison-panel">
      <div className="comparison-heading">
        <div><h2>Driver comparison</h2><p>Selected synthetic safety profiles · fixed period</p></div>
        <button className="icon-button" aria-label="Clear driver comparison" onClick={onClear}><X size={16} /></button>
      </div>
      <div className="comparison-drivers">
        {drivers.map((driver) => (
          <div className="comparison-driver" key={driver._id}>
            <div className="comparison-name">
              <span className={`driver-avatar mini ${driver.avatarTone}`}>{driver.initials}</span>
              <strong>{driver.name}</strong>
              <b>{driver.safetyScore}</b>
            </div>
            <div className="compare-bar"><i style={{ width: `${driver.safetyScore}%` }} /></div>
            <div className="comparison-foot">
              <span>{driver.milesDriven} miles</span>
              <span>{driver.tripsCompleted} trips</span>
              <span>{driver.harshBraking + driver.speedingEvents} events</span>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function EventIcon({ type }: { type: FleetEvent["type"] }) {
  if (type === "speeding") return <Gauge size={15} />;
  if (type === "seatbelt") return <Shield size={15} />;
  if (type === "camera_obstruction") return <AlertTriangle size={15} />;
  return <Activity size={15} />;
}

function PanelHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel-heading">
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      {action}
    </div>
  );
}

function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div className="inline-error" role="alert">
      <AlertTriangle size={16} />
      <span>{message}</span>
      {onRetry && <button className="text-button" onClick={onRetry}>Retry</button>}
      {onDismiss && <button aria-label="Dismiss error" className="icon-button" onClick={onDismiss}><X size={14} /></button>}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon">{icon}</span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}

function LoadingScreen() {
  return (
    <main className="loading-screen" aria-live="polite">
      <div className="loading-brand"><span className="brand-mark">s</span><strong>Fleet operations</strong></div>
      <div className="loading-spinner" />
      <strong>Loading synthetic fleet data</strong>
      <p>Connecting to the local demo workspace…</p>
    </main>
  );
}

function LoadingState() {
  return (
    <div className="loading-state" aria-live="polite">
      <div className="loading-spinner small" />
      <span>Loading local fleet data…</span>
    </div>
  );
}

function mapPosition(latitude: number, longitude: number) {
  const x = ((longitude + 122.45) / 0.21) * 100;
  const y = ((37.9 - latitude) / 0.36) * 100;
  return {
    x: Math.max(6, Math.min(93, x)),
    y: Math.max(8, Math.min(89, y)),
  };
}

function aggregateSeries(series: FleetAnalytics["series"]) {
  const groups = 7;
  const buckets: Array<{ label: string; miles: number; trips: number; events: number }> = [];
  const chunkSize = Math.max(1, Math.ceil(series.length / groups));
  for (let index = 0; index < series.length; index += chunkSize) {
    const chunk = series.slice(index, index + chunkSize);
    if (!chunk.length) continue;
    buckets.push({
      label: chunk.length === 1 ? chunk[0].label : `${chunk[0].label}–${chunk[chunk.length - 1].label}`,
      miles: chunk.reduce((sum, item) => sum + item.miles, 0),
      trips: chunk.reduce((sum, item) => sum + item.trips, 0),
      events: chunk.reduce((sum, item) => sum + item.safetyEvents, 0),
    });
  }
  return buckets;
}

function headingFor(view: View) {
  if (view === "Overview") return "Fleet overview";
  if (view === "Vehicles") return "Vehicles";
  if (view === "Trips") return "Trips & routes";
  if (view === "Safety") return "Safety events";
  if (view === "Maintenance") return "Maintenance";
  if (view === "Drivers") return "Driver performance";
  if (view === "Analytics") return "Fleet analytics";
  return "Alert inbox";
}

function subtitleFor(view: View) {
  const subtitles: Record<View, string> = {
    Overview: "Stay ahead of every vehicle, route, and safety moment.",
    Vehicles: "Search the fleet, inspect static locations, and update vehicle state.",
    Trips: "Review deterministic trip history and preview local fixture routes.",
    Safety: "Review safety events, acknowledge findings, and resolve follow-up.",
    Maintenance: "Schedule and track synthetic maintenance work orders.",
    Drivers: "Compare illustrative driver safety scores and trip trends.",
    Analytics: "Explore simulated fleet usage, fuel, and safety trends.",
    Alerts: "Review local safety alerts. No notifications are sent.",
  };
  return subtitles[view];
}

function rangeLabel(range: AnalyticsRange) {
  return range === "7d" ? "Last 7 days" : range === "30d" ? "Last 30 days" : "Last 90 days";
}

function toneForState(state: VehicleState) {
  if (state === "active") return "active";
  if (state === "idle") return "idle";
  if (state === "maintenance") return "service";
  return "offline";
}

function labelForVehicleState(state: VehicleState) {
  if (state === "out_of_service") return "Out of service";
  if (state === "maintenance") return "In service";
  return state[0].toUpperCase() + state.slice(1);
}

function labelForStatus(status: FleetEvent["status"]) {
  if (status === "acknowledged") return "Acknowledged";
  return status[0].toUpperCase() + status.slice(1);
}

function labelForMaintenance(kind: FleetMaintenance["kind"]) {
  return {
    oil_change: "Oil change",
    tire_rotation: "Tire rotation",
    brake_inspection: "Brake inspection",
    scheduled_service: "Scheduled service",
    annual_inspection: "Annual inspection",
  }[kind];
}

function labelForMaintenanceStatus(status: FleetMaintenance["status"]) {
  return status.replace("_", " ");
}

function typeInitials(type: FleetVehicle["vehicleType"]) {
  return {
    cargo_van: "CV",
    box_truck: "BT",
    pickup: "PU",
    service_truck: "ST",
  }[type];
}

function formatDate(value: string, dateOnly = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(
    "en-US",
    dateOnly
      ? { month: "short", day: "numeric", year: "numeric" }
      : { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" },
  ).format(date);
}
