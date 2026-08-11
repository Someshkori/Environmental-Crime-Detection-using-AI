import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const crimeDistribution = [
  { name: "Forest Loss", value: 36 },
  { name: "Mining", value: 24 },
  { name: "Water Encroachment", value: 22 },
  { name: "Illegal Construction", value: 18 }
];

const COLORS = ["#10b981", "#f59e0b", "#38bdf8", "#f97316"];

export default function CrimePieChart() {
  return (
    <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-col gap-2">
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Crime Distribution</p>
        <h2 className="text-2xl font-semibold text-white">Crime Category Spread</h2>
      </div>

      <div className="mt-6 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={crimeDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={56} outerRadius={96} paddingAngle={4} stroke="transparent">
              {crimeDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14 }} />
            <Legend verticalAlign="bottom" wrapperStyle={{ color: "#cbd5e1" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
