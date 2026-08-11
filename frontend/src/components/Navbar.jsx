import { useState } from "react";
import { FiBell, FiUser, FiMoon, FiSearch, FiSun } from "react-icons/fi";
import useAuth from "../hooks/useAuth";

export default function Navbar() {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-center p-6 bg-slate-950/70 backdrop-blur-xl rounded-3xl shadow-glow border border-white/10">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-400">Environmental Crime Detection System</p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <span className="inline-flex items-center justify-center rounded-3xl bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-emerald-300">
            EcoCommand
          </span>
          <h1 className="text-2xl font-semibold text-white">Command Center</h1>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <label className="relative block">
          <span className="sr-only">Search</span>
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-500">
            <FiSearch size={18} />
          </span>
          <input
            type="search"
            placeholder="Search alerts, regions..."
            className="h-12 w-full min-w-[220px] rounded-3xl border border-white/10 bg-slate-900/80 pl-12 pr-4 text-sm text-slate-200 outline-none transition focus:border-emerald-400"
          />
        </label>

        <button className="inline-flex h-12 items-center justify-center rounded-3xl bg-slate-900/80 px-4 text-slate-200 hover:bg-white/5 transition">
          <FiBell size={20} />
        </button>

        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="inline-flex h-12 items-center justify-center rounded-3xl bg-slate-900/80 px-4 text-slate-200 hover:bg-white/5 transition"
        >
          {darkMode ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>

        <div className="flex items-center gap-3 rounded-3xl bg-slate-900/80 px-4 py-3 border border-white/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
            <FiUser size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-400">Logged in as</p>
            <p className="text-sm font-medium text-white">{user?.username ?? "Operator"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
