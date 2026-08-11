import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FiBarChart2,
  FiActivity,
  FiBell,
  FiMap,
  FiSettings,
  FiTrendingUp,
  FiLogOut,
  FiChevronLeft,
  FiChevronRight,
  FiMonitor,
} from "react-icons/fi";
import useAuth from "../hooks/useAuth";

const items = [
  {
    label: "Dashboard",
    icon: FiBarChart2,
    to: "/dashboard",
  },
  {
    label: "Analyze Images",
    icon: FiActivity,
    to: "/dashboard/analyze",
  },
  {
    label: "Monitoring",
    icon: FiMonitor,
    to: "/dashboard/monitoring",
  },
  {
    label: "Alerts",
    icon: FiBell,
    to: "/dashboard/alerts",
  },
  {
    label: "History",
    icon: FiMap,
    to: "/dashboard/history",
  },
  {
    label: "Reports",
    icon: FiTrendingUp,
    to: "/dashboard/reports",
  },
  {
    label: "Settings",
    icon: FiSettings,
    to: "/dashboard/settings",
  },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`xl:flex xl:flex-col gap-6 p-4 xl:p-6 bg-slate-950/90 backdrop-blur-xl rounded-3xl border border-white/10 shadow-glow transition-all ${
        collapsed ? "xl:w-20" : "xl:w-72"
      }`}
    >
      {/* =========================
          SIDEBAR HEADER
      ========================== */}
      <div className="flex items-center justify-between">
        {!collapsed ? (
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-400">
              Environmental
            </p>

            <h2 className="mt-1 text-lg font-semibold text-white">
              Crime Detection
            </h2>
          </div>
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-lg font-bold text-emerald-300">
            E
          </div>
        )}

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-white/10 bg-slate-900/70 text-slate-300 transition hover:bg-slate-800"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <FiChevronRight size={18} />
          ) : (
            <FiChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* =========================
          NAVIGATION
      ========================== */}
      <nav className="flex flex-col gap-2">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === "/dashboard"}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-3xl px-4 py-3 text-left transition ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "text-slate-300 hover:bg-white/5"
                } ${collapsed ? "justify-center px-3" : ""}`
              }
            >
              <Icon size={18} />

              {!collapsed && (
                <span className="text-sm font-medium">
                  {item.label}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* =========================
          LOGOUT
      ========================== */}
      <button
        type="button"
        onClick={logout}
        title={collapsed ? "Logout" : undefined}
        className="mt-auto flex items-center justify-center gap-2 rounded-3xl border border-emerald-500/20 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
      >
        <FiLogOut size={18} />

        {!collapsed && "Logout"}
      </button>
    </aside>
  );
}