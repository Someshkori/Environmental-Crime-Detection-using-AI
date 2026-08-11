import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const monthlyDetections = [
  { month: "Jan", detections: 10 },
  { month: "Feb", detections: 16 },
  { month: "Mar", detections: 14 },
  { month: "Apr", detections: 22 },
  { month: "May", detections: 28 },
  { month: "Jun", detections: 31 },
  { month: "Jul", detections: 35 },
  { month: "Aug", detections: 42 }
];

export default function DetectionChart() {
  return (
    <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-col gap-2">
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">AI Detection Chart</p>
        <h2 className="text-2xl font-semibold text-white">Monthly Detections</h2>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyDetections} margin={{ top: 20, right: 10, left: -10, bottom: 10 }}>
            <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
            <XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={false} />
            <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14 }} />
            <Line type="monotone" dataKey="detections" stroke="#22c55e" strokeWidth={4} dot={{ r: 4, fill: "#10b981" }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
