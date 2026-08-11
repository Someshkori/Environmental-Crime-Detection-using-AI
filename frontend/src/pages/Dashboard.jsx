import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiTrendingUp,
  FiShield,
  FiClock,
  FiMapPin,
} from "react-icons/fi";

import DashboardCard from "../components/DashboardCard";
import MapPreview from "../components/MapPreview";
import RecentAlerts from "../components/RecentAlerts";
import DetectionChart from "../components/DetectionChart";
import CrimePieChart from "../components/CrimePieChart";

import api from "../services/api";


export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    fetchDashboard();
  }, []);


  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/dashboard/");

      console.log("DASHBOARD DATA:", response.data);

      setDashboard(response.data);

    } catch (err) {
      console.error("DASHBOARD ERROR:", err);

      if (err.response) {
        setError(
          err.response.data?.detail ||
          "Unable to load dashboard."
        );
      } else {
        setError(
          "Cannot connect to the backend."
        );
      }
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-600 border-t-emerald-400" />
          Loading dashboard...
        </div>
      </div>
    );
  }


  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5">
        <p className="text-rose-400">
          {error}
        </p>

        <button
          onClick={fetchDashboard}
          className="mt-4 rounded-xl bg-emerald-500 px-4 py-2 font-medium text-slate-950"
        >
          Retry
        </button>
      </div>
    );
  }


  const stats = [
    {
      title: "Total Alerts",
      value: dashboard?.total_alerts ?? 0,
      icon: FiTrendingUp,
      gradient:
        "from-emerald-500/10 to-emerald-700/10",
    },
    {
      title: "Critical Alerts",
      value: dashboard?.critical_alerts ?? 0,
      icon: FiShield,
      gradient:
        "from-rose-500/10 to-rose-700/10",
    },
    {
      title: "Today's Scans",
      value: dashboard?.todays_scans ?? 0,
      icon: FiClock,
      gradient:
        "from-sky-500/10 to-sky-700/10",
    },
    {
      title: "Forest Area Monitored",
      value: `${dashboard?.forest_area ?? 0} km²`,
      icon: FiMapPin,
      gradient:
        "from-emerald-400/10 to-emerald-600/10",
    },
  ];


  return (
    <div className="space-y-6">

      {/* Statistics */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
      >

        {stats.map((item) => (
          <DashboardCard
            key={item.title}
            title={item.title}
            value={item.value}
            icon={item.icon}
            gradient={item.gradient}
          />
        ))}

      </motion.section>


      {/* Map */}
      <motion.section
        initial={{
          opacity: 0,
          y: 24
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.5,
          delay: 0.05
        }}
      >
        <MapPreview />
      </motion.section>


      {/* Alerts + Charts */}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">

        <RecentAlerts />

        <div className="space-y-6">
          <DetectionChart />
          <CrimePieChart />
        </div>

      </div>

    </div>
  );
}