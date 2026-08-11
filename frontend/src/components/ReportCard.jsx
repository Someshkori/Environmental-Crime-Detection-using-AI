export default function ReportCard({ title, value, label, accent }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-glow backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.35em] text-slate-500">{title}</p>
      <div className="mt-4 flex items-end gap-3">
        <p className={`text-4xl font-semibold ${accent || "text-white"}`}>{value}</p>
        {label ? <span className="text-sm text-slate-400">{label}</span> : null}
      </div>
    </div>
  );
}
