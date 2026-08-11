import { FiDownload, FiFileText, FiPrinter } from "react-icons/fi";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend
} from "recharts";
import PageHeader from "../components/PageHeader";
import ReportCard from "../components/ReportCard";
import ReportSummaryCard from "../components/ReportSummaryCard";

const overviewStats = [
  { title: "Total Crimes", value: "741", label: "Active incidents" },
  { title: "Forest Loss", value: "312", label: " hectares affected", accent: "text-emerald-300" },
  { title: "Mining Cases", value: "215", label: "Illegal operations", accent: "text-amber-300" },
  { title: "Water Encroachment", value: "214", label: "Sensitive zones", accent: "text-sky-300" },
  { title: "Today's Scans", value: "68", label: "Completed surveys", accent: "text-white" }
];

const monthlyDetections = [
  { month: "Jan", detections: 82 },
  { month: "Feb", detections: 97 },
  { month: "Mar", detections: 112 },
  { month: "Apr", detections: 136 },
  { month: "May", detections: 158 },
  { month: "Jun", detections: 145 },
  { month: "Jul", detections: 162 },
  { month: "Aug", detections: 174 },
  { month: "Sep", detections: 189 },
  { month: "Oct", detections: 171 },
  { month: "Nov", detections: 159 },
  { month: "Dec", detections: 183 }
];

const crimeDistribution = [
  { name: "Forest Loss", value: 38 },
  { name: "Water Encroachment", value: 27 },
  { name: "Mining Cases", value: 20 },
  { name: "Illegal Dumping", value: 15 }
];

const severityData = [
  { severity: "Low", count: 118 },
  { severity: "Medium", count: 204 },
  { severity: "High", count: 178 },
  { severity: "Critical", count: 94 }
];

const weeklyDetectionData = [
  { weekday: "Mon", scans: 13 },
  { weekday: "Tue", scans: 15 },
  { weekday: "Wed", scans: 18 },
  { weekday: "Thu", scans: 21 },
  { weekday: "Fri", scans: 17 },
  { weekday: "Sat", scans: 12 },
  { weekday: "Sun", scans: 12 }
];

const distributionColors = ["#10b981", "#38bdf8", "#f59e0b", "#ef4444"];

const summaryStats = [
  { title: "Total Forest Loss", value: "312 ha", description: "Affected land area this quarter." },
  { title: "Most Affected District", value: "Bayview", description: "Highest concentration of incidents." },
  { title: "Highest Severity Area", value: "Riverside", description: "Critical zone with active monitoring." }
];

export default function Reports() {
  const downloadCSV = () => {
    const headers = ["Month", "Detections", "Forest Loss", "Water Encroachment", "Mining Cases"];
    const rows = monthlyDetections.map((item) => [item.month, item.detections, "", "", ""]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "environmental_report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "landscape" });

    doc.setFontSize(18);
    doc.text("Environmental Monitoring Report", 16, 20);
    doc.setFontSize(11);
    doc.text("Summary of detected incidents, severity and habitat impact.", 16, 30);

    doc.setFontSize(12);
    summaryStats.forEach((item, index) => {
      const x = 16 + (index % 3) * 90;
      const y = 42 + Math.floor(index / 3) * 40;
      doc.text(item.title, x, y);
      doc.setFontSize(16);
      doc.text(item.value, x, y + 8);
      doc.setFontSize(11);
      doc.text(item.description, x, y + 16);
      doc.setFontSize(12);
    });

    doc.save("environmental_report.pdf");
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-8">
      <PageHeader
        title="Reports"
        subtitle="Intelligence Dashboard"
        actions={
          <>
            <button
              type="button"
              onClick={downloadCSV}
              className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-emerald-400/30"
            >
              <FiFileText /> Download CSV
            </button>
            <button
              type="button"
              onClick={downloadPDF}
              className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/10"
            >
              <FiDownload /> Download PDF
            </button>
            <button
              type="button"
              onClick={printReport}
              className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-emerald-400/30"
            >
              <FiPrinter /> Print Report
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-5">
        {overviewStats.map((stat) => (
          <ReportCard key={stat.title} title={stat.title} value={stat.value} label={stat.label} accent={stat.accent} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Monthly Detection</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Detection Trend</h2>
            </div>
            <span className="rounded-full bg-slate-900/90 px-4 py-2 text-xs uppercase tracking-[0.35em] text-slate-400">
              12 months
            </span>
          </div>
          <div className="mt-6 h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyDetections} margin={{ top: 20, right: 20, left: -10, bottom: 10 }}>
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: 16 }} />
                <Legend wrapperStyle={{ color: "#94a3b8" }} />
                <Line type="monotone" dataKey="detections" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "#10b981" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Crime Distribution</p>
            <div className="mt-6 h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={crimeDistribution} dataKey="value" innerRadius={56} outerRadius={90} paddingAngle={4}>
                    {crimeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={distributionColors[index % distributionColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: 16 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 grid gap-3">
              {crimeDistribution.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between rounded-3xl bg-slate-900/80 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: distributionColors[index % distributionColors.length] }} />
                    <p className="text-sm text-slate-200">{item.name}</p>
                  </div>
                  <p className="text-sm font-semibold text-white">{item.value}%</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Severity</p>
            <div className="mt-6 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={severityData} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                  <XAxis dataKey="severity" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: 16 }} />
                  <Bar dataKey="count" fill="#f97316" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {summaryStats.map((summary) => (
          <ReportSummaryCard key={summary.title} title={summary.title} value={summary.value} description={summary.description} />
        ))}
      </div>

      <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Weekly Detection</p>
        <div className="mt-6 h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyDetectionData} margin={{ top: 20, right: 20, left: -10, bottom: 10 }}>
              <defs>
                <linearGradient id="weeklyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
              <XAxis dataKey="weekday" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: 16 }} />
              <Area type="monotone" dataKey="scans" stroke="#38bdf8" fill="url(#weeklyGrad)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
