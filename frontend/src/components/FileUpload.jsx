import { motion } from "framer-motion";

export default function FileUpload({ label, file, onChange, hint }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-5 shadow-glow">
      <p className="text-sm text-slate-400">{label}</p>
      <label className="mt-4 flex min-h-[180px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-800 bg-slate-900/50 p-6 text-center transition hover:border-emerald-400 hover:bg-slate-900">
        <div className="pointer-events-none">
          <p className="text-lg font-semibold text-white">{file ? file.name : "Drag and drop or browse"}</p>
          <p className="mt-2 text-sm text-slate-500">{hint}</p>
        </div>
        <input type="file" className="sr-only" onChange={onChange} />
      </label>
    </div>
  );
}
