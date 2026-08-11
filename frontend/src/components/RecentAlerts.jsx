import { motion } from "framer-motion";

const alerts = [
  { id: 8123, crime: "Illegal Dumping", severity: "High", district: "Riverside", status: "Active", date: "2026-08-06" },
  { id: 8124, crime: "Forest Encroachment", severity: "Medium", district: "Evergreen", status: "Investigating", date: "2026-08-05" },
  { id: 8125, crime: "Water Pollution", severity: "Low", district: "Bayview", status: "Monitored", date: "2026-08-04" },
  { id: 8126, crime: "Illegal Construction", severity: "High", district: "Hillside", status: "Active", date: "2026-08-03" },
  { id: 8127, crime: "Mining Activity", severity: "Medium", district: "Red Creek", status: "Investigating", date: "2026-08-02" },
  { id: 8128, crime: "River Encroachment", severity: "Low", district: "Greenfield", status: "Resolved", date: "2026-08-01" }
];

function severityClass(severity) {
  if (severity === "High") return "bg-rose-500/10 text-rose-300";
  if (severity === "Medium") return "bg-orange-500/10 text-orange-300";
  return "bg-emerald-500/10 text-emerald-300";
}

export default function RecentAlerts() {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Recent Alerts</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Latest Detection Activity</h2>
        </div>
        <button className="rounded-3xl bg-slate-900/80 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/5 transition">
          View full history
        </button>
      </div>

      <div className="mt-6 overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/90">
        <table className="min-w-full table-auto text-left text-sm text-slate-300">
          <thead className="bg-slate-900/80 text-slate-500">
            <tr>
              <th className="px-5 py-4">ID</th>
              <th className="px-5 py-4">Crime</th>
              <th className="px-5 py-4">Severity</th>
              <th className="px-5 py-4">District</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => (
              <tr key={alert.id} className="border-t border-white/10 hover:bg-white/5 transition">
                <td className="px-5 py-4 font-medium text-white">{alert.id}</td>
                <td className="px-5 py-4">{alert.crime}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${severityClass(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </td>
                <td className="px-5 py-4">{alert.district}</td>
                <td className="px-5 py-4 text-slate-200">{alert.status}</td>
                <td className="px-5 py-4">{alert.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
