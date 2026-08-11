export default function ProgressBar({ progress }) {
  return (
    <div className="rounded-full bg-slate-900/80 p-1">
      <div className="h-3 rounded-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
    </div>
  );
}
