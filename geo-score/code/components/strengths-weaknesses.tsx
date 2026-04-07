import { GeoResult } from "@/lib/types";

export function StrengthsWeaknesses({ result }: { result: GeoResult }) {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-[1.75rem] border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-5 shadow-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">What is already working</p>
        <h3 className="mt-2 text-2xl font-semibold text-teal-950">Strengths</h3>
        <ul className="mt-4 space-y-2 text-sm text-teal-950">
          {result.strengths.map((item) => (
            <li key={item} className="rounded-[1rem] bg-white/90 px-3 py-3">
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-[1.75rem] border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-5 shadow-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">What is holding the score back</p>
        <h3 className="mt-2 text-2xl font-semibold text-orange-950">Weaknesses</h3>
        <ul className="mt-4 space-y-2 text-sm text-orange-950">
          {result.weaknesses.map((item) => (
            <li key={item} className="rounded-[1rem] bg-white/90 px-3 py-3">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
