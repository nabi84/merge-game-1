import { GeoResult } from "@/lib/types";

export function RecommendationsList({ result }: { result: GeoResult }) {
  return (
    <section className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-xl font-semibold text-slate-900">Prioritized Recommendations</h3>
        <p className="text-sm text-slate-500">Highest-impact GEO improvements first</p>
      </div>
      <div className="mt-5 space-y-4">
        {result.recommendations.map((recommendation) => (
          <article key={recommendation.title} className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="text-base font-semibold text-slate-900">{recommendation.title}</h4>
                <p className="mt-1 text-sm text-slate-600">{recommendation.whyItMatters}</p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="rounded-full bg-ink px-3 py-1 font-semibold text-white">
                  {recommendation.priority}
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-slate-500 shadow-sm">
                  Impact {recommendation.impact}/10
                </span>
              </div>
            </div>
            <div className="mt-4 rounded-[1rem] border border-slate-200 bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">How to fix it</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">{recommendation.howToFix}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
