import { motion } from "framer-motion";

export default function StatsCard({ title, value, suffix, icon, className }) {
  const Icon = icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-[28px] border border-white/10 bg-slate-950/80 p-6 shadow-glow transition hover:-translate-y-1 ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="rounded-3xl bg-white/5 p-4 text-emerald-300 shadow-inner">
          <Icon size={24} />
        </div>
        <p className="text-sm uppercase tracking-[0.35em] text-slate-500">{title}</p>
      </div>
      <p className="mt-6 text-4xl font-semibold text-white">
        {value}
        {suffix && <span className="text-lg text-slate-400">{suffix}</span>}
      </p>
    </motion.div>
  );
}
