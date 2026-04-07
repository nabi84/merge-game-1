import { GeoResult } from "@/lib/types";

export function ScoreHero({ result }: { result: GeoResult }) {
  return (
    <section className="halo-panel rounded-[2rem] bg-[#0f172a] px-6 py-7 text-white shadow-panel sm:px-8 sm:py-8">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-6">
          <div className="flex h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-white/5 shadow-[inset_0_1px_40px_rgba(255,255,255,0.08)]">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Score</p>
              <div className="mt-2 text-5xl font-semibold leading-none">{result.overallScore}</div>
            </div>
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-slate-300">Overall GEO Score</p>
            <h3 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{result.label} AI visibility potential</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">
              {result.methodology.notes[0]} The score blends structural page signals with qualitative AI analysis.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:min-w-80">
          <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Method</p>
            <p className="mt-2 text-lg font-semibold text-white">Hybrid scoring</p>
            <p className="mt-1 text-sm text-slate-300">Deterministic signals plus grounded AI review.</p>
          </div>
          <div className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Focus</p>
            <p className="mt-2 text-lg font-semibold text-white">Citation readiness</p>
            <p className="mt-1 text-sm text-slate-300">How reusable the page is in generated answers.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
