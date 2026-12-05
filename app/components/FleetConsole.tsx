"use client";

import {
  Activity,
  ArrowUpRight,
  AlertTriangle,
  Bell,
  ChevronDown,
  CircleHelp,
  Clock3,
  Fuel,
  Gauge,
  LayoutDashboard,
  MapPinned,
  Menu,
  Search,
  Settings2,
  Shield,
  Truck,
  Wrench,
} from "lucide-react";
import { useState } from "react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Vehicles", icon: Truck },
  { label: "Trips", icon: MapPinned },
  { label: "Safety", icon: Shield, count: "4" },
  { label: "Maintenance", icon: Wrench },
  { label: "Drivers", icon: Gauge },
  { label: "Analytics", icon: Activity },
];

export default function FleetConsole() {
  const [activeView, setActiveView] = useState("Overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="app-shell">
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
            ×
          </button>
        </div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">N</span>
          <span className="workspace-copy">
            <strong>Northstar Logistics</strong>
            <small>Demo fleet · 24 assets</small>
          </span>
          <ChevronDown size={15} />
        </div>
        <div className="nav-section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Fleet workspace">
          {navigation.map(({ label, icon: Icon, count }) => (
            <button
              aria-current={activeView === label ? "page" : undefined}
              className={`nav-item ${activeView === label ? "active" : ""}`}
              key={label}
              onClick={() => {
                setActiveView(label);
                setMobileNavOpen(false);
              }}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {count && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>
        <div className="nav-section-label nav-section-bottom">MANAGE</div>
        <button className="nav-item">
          <Settings2 size={17} strokeWidth={1.8} />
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
          <button className="profile-button">
            <span className="profile-avatar">JD</span>
            <span className="workspace-copy">
              <strong>Jordan Davis</strong>
              <small>Fleet manager</small>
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
            <strong>{activeView}</strong>
          </div>
          <div className="topbar-actions">
            <div className="demo-pill">
              <span /> DEMO DATA
            </div>
            <button aria-label="Help" className="icon-button">
              <CircleHelp size={18} />
            </button>
            <button aria-label="Notifications" className="icon-button">
              <Bell size={18} />
              <i className="notification-dot" />
            </button>
            <button className="topbar-user">
              <span className="profile-avatar top-avatar">JD</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <main className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">MONDAY, DECEMBER 5, 2026</div>
              <h1>{activeView === "Overview" ? "Fleet overview" : activeView}</h1>
              <p>Stay ahead of every vehicle, route, and safety moment.</p>
            </div>
            <button className="button button-secondary">
              <Clock3 size={15} />
              Last 7 days
              <ChevronDown size={14} />
            </button>
          </div>

          <div className="simulation-banner">
            <AlertTriangle size={16} />
            <span>
              <strong>Simulation environment.</strong> Fixed demo coordinates,
              drivers, trips, and events only. No live tracking or integrations.
            </span>
            <button aria-label="Dismiss simulation notice">×</button>
          </div>

          <section aria-label="Fleet summary" className="metric-grid">
            <MetricCard
              icon={<Truck size={17} />}
              label="Vehicles in fleet"
              value="24"
              note="18 active today"
              tone="blue"
            />
            <MetricCard
              icon={<MapPinned size={17} />}
              label="Miles driven"
              value="4,286"
              note="+8.4% vs. last week"
              tone="green"
            />
            <MetricCard
              icon={<Shield size={17} />}
              label="Safety score"
              value="94"
              suffix="/100"
              note="Fleet average"
              tone="purple"
            />
            <MetricCard
              icon={<Fuel size={17} />}
              label="Fuel efficiency"
              value="8.2"
              suffix=" mpg"
              note="Across active vehicles"
              tone="orange"
            />
          </section>

          <section className="workspace-grid">
            <article className="panel map-panel">
              <div className="panel-heading">
                <div>
                  <h2>Vehicle locations</h2>
                  <p>Static fixture coordinates · San Francisco Bay</p>
                </div>
                <button className="button button-light button-small">
                  <span className="status-dot status-green" />
                  18 active
                  <ChevronDown size={14} />
                </button>
              </div>
              <div className="map-placeholder">
                <div className="map-road road-one" />
                <div className="map-road road-two" />
                <div className="map-road road-three" />
                <div className="map-road road-four" />
                <span className="map-water">SAN FRANCISCO BAY</span>
                <div className="map-label label-sf">SAN FRANCISCO</div>
                <div className="map-label label-oak">OAKLAND</div>
                <div className="map-label label-berk">BERKELEY</div>
                <button className="vehicle-pin pin-one" aria-label="Unit 204">
                  <Truck size={14} />
                </button>
                <button className="vehicle-pin pin-two" aria-label="Unit 118">
                  <Truck size={14} />
                </button>
                <button className="vehicle-pin pin-three" aria-label="Unit 327">
                  <Truck size={14} />
                </button>
                <button className="vehicle-pin pin-four" aria-label="Unit 215">
                  <Truck size={14} />
                </button>
                <div className="map-legend">
                  <span><i className="legend-active" /> Active</span>
                  <span><i className="legend-idle" /> Idle</span>
                  <span><i className="legend-service" /> In service</span>
                </div>
                <div className="map-zoom">
                  <button aria-label="Zoom in">+</button>
                  <button aria-label="Zoom out">−</button>
                </div>
              </div>
            </article>

            <article className="panel asset-panel">
              <div className="panel-heading asset-heading">
                <div>
                  <h2>Fleet vehicles</h2>
                  <p>24 assets · 18 active</p>
                </div>
                <button aria-label="Vehicle list options" className="icon-button">
                  <Search size={17} />
                </button>
              </div>
              <div className="asset-list">
                <AssetRow
                  unit="204"
                  name="Ford Transit 350"
                  location="SoMa, San Francisco"
                  state="On trip"
                  tone="active"
                  initials="FT"
                />
                <AssetRow
                  unit="118"
                  name="Chevrolet Express"
                  location="Oakland, CA"
                  state="Idle"
                  tone="idle"
                  initials="CE"
                />
                <AssetRow
                  unit="327"
                  name="Ford F-250"
                  location="Berkeley, CA"
                  state="On trip"
                  tone="active"
                  initials="F2"
                />
                <AssetRow
                  unit="215"
                  name="Mercedes Sprinter"
                  location="Emeryville, CA"
                  state="In service"
                  tone="service"
                  initials="MS"
                />
              </div>
              <button
                className="text-link"
                onClick={() => setActiveView("Vehicles")}
              >
                View all vehicles <span>→</span>
              </button>
            </article>
          </section>
          <footer className="page-footer">
            <span>Telemetry shown is simulated and for demonstration only.</span>
            <span>Northstar Logistics · Fleet operations reference</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  suffix,
  note,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix?: string;
  note: string;
  tone: string;
}) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}>{icon}</div>
      <div className="metric-copy">
        <span className="metric-label">{label}</span>
        <div className="metric-value">
          {value}
          <span>{suffix}</span>
        </div>
        <span className="metric-note">{note}</span>
      </div>
      <ArrowUpRight className="metric-trend" size={15} />
    </article>
  );
}

function AssetRow({
  unit,
  name,
  location,
  state,
  tone,
  initials,
}: {
  unit: string;
  name: string;
  location: string;
  state: string;
  tone: string;
  initials: string;
}) {
  return (
    <div className="asset-row">
      <span className={`vehicle-avatar ${tone}`}>{initials}</span>
      <div className="asset-details">
        <strong>Unit {unit}</strong>
        <span>{name}</span>
        <small>{location}</small>
      </div>
      <span className={`asset-state ${tone}`}>
        <i />
        {state}
      </span>
    </div>
  );
}
