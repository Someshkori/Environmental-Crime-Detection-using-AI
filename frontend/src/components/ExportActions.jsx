import { FiDownload, FiFileText } from "react-icons/fi";

export default function ExportActions({ onExportCSV, onExportPDF }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onExportCSV}
        className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:border-emerald-400/30 hover:bg-emerald-500/15"
      >
        <FiDownload size={16} /> Export CSV
      </button>
      <button
        type="button"
        onClick={onExportPDF}
        className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-slate-900/80 px-4 py-3 text-sm font-medium text-slate-100 transition hover:border-emerald-400/30 hover:bg-slate-900/95"
      >
        <FiFileText size={16} /> Export PDF
      </button>
    </div>
  );
}
