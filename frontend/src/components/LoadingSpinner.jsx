export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center">
      <div className="h-12 w-12 rounded-full border-4 border-slate-700 border-t-emerald-400 animate-spin" />
    </div>
  );
}
