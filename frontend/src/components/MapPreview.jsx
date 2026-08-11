export default function MapPreview() {
  return (
    <div className="rounded-[32px] border border-white/10 bg-slate-950/80 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Satellite Monitoring Area</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Satellite Monitoring Area</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            This is a live preview of the monitored region. Open the full map to inspect satellite overlays and environmental crime hotspots.
          </p>
        </div>
        <button className="mt-4 inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3 text-sm font-semibold text-slate-950 shadow-glow hover:from-emerald-400 hover:to-emerald-500 transition md:mt-0">
          Open Full Map
        </button>
      </div>

      <div className="mt-6 h-[360px] overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/90 shadow-inner">
        <div className="flex h-full items-center justify-center text-center text-slate-500">
          <div className="space-y-3 px-6">
            <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-emerald-500/20 via-slate-800 to-slate-900/70 shadow-glow" />
            <p className="text-xl font-semibold text-white">Map preview unavailable in mock mode</p>
            <p className="text-sm text-slate-500">A full interactive map will be added in the next phase.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
