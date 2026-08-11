export default function AnalysisResultCard({ title, value, helper, tone }) {
  const toneStyles = {
    normal: "bg-emerald-500/10 text-emerald-300",
    medium: "bg-orange-500/10 text-orange-300",
    critical: "bg-rose-500/10 text-rose-300"
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-soft backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{title}</p>
        {tone && <span className={`rounded-full px-3 py-1 text-xs font-semibold ${toneStyles[tone] || toneStyles.normal}`}>{tone}</span>}
      </div>
      <p className="mt-5 text-3xl font-semibold text-white">{value}</p>
      {helper && <p className="mt-3 text-sm text-slate-400">{helper}</p>}
    </div>
  );
}
