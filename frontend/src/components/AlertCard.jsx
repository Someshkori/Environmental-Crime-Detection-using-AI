import { motion } from "framer-motion";

export default function AlertCard({ label, value, colorClass }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-glow ${colorClass}`}
    >
      <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{label}</p>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
    </motion.div>
  );
}
