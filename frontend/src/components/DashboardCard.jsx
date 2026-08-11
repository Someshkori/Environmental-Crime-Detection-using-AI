import { motion } from "framer-motion";

export default function DashboardCard({ title, value, icon: Icon, gradient }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl transition-transform hover:-translate-y-1 hover:border-emerald-400/30 ${gradient}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{title}</p>
          <p className="mt-4 text-4xl font-semibold text-white">{value}</p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 text-emerald-300 shadow-soft">
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}
