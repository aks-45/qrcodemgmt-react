import {
  Activity,
  ChartNoAxesCombined,
  LogOut,
  Menu,
  QrCode,
  ScanLine,
  TableProperties,
  X
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", icon: ChartNoAxesCombined, label: "Dashboard", end: true },
  { to: "/create", icon: QrCode, label: "Create QR" },
  { to: "/records", icon: TableProperties, label: "View Records" },
  { to: "/view", icon: ScanLine, label: "Scanner View" }
];

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onToggleMobile,
  onLogout,
  user
}) {
  return (
    <>
      <button type="button" className="mobile-nav-toggle" onClick={onToggleMobile} aria-label="Open navigation">
        <Menu size={20} />
      </button>
      <div className={mobileOpen ? "sidebar-overlay show" : "sidebar-overlay"} onClick={onToggleMobile} />
      <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand-wrap">
            <div className="brand-icon">
              <Activity size={18} />
            </div>
            <div className="brand-text">
              <h1>Parul Industries</h1>
              <p>Medicinal Cloud Panel</p>
            </div>
          </div>
          <div className="sidebar-actions">
            <button type="button" className="icon-button desktop-only" onClick={onToggleCollapse}>
              {collapsed ? <Menu size={17} /> : <X size={17} />}
            </button>
            <button type="button" className="icon-button mobile-only" onClick={onToggleMobile}>
              <X size={17} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                onClick={() => {
                  if (mobileOpen) onToggleMobile();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <p className="user-pill">Signed in as {user || "admin"}</p>
          <button type="button" className="logout-button" onClick={onLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
