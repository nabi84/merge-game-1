import { GeoResult } from "@/lib/types";

export function AnswerabilityPreview({ result }: { result: GeoResult }) {
  return (
    <section className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-panel">
        <h3 className="text-xl font-semibold text-slate-900">AI Answerability Preview</h3>
        <p className="mt-3 text-sm leading-6 text-slate-600">{result.answerabilityPreview.summary}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Likely answers well</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {result.answerabilityPreview.answersWell.map((item) => (
                <li key={item} className="rounded-[1rem] bg-teal-50 px-3 py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-coral">Likely answers poorly</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {result.answerabilityPreview.answersPoorly.map((item) => (
                <li key={item} className="rounded-[1rem] bg-rose-50 px-3 py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="rounded-[1.75rem] border border-slate-200 bg-sand p-6 shadow-panel">
        <h3 className="text-lg font-semibold text-slate-900">Methodology</h3>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          GEO Score estimates whether a page is easy for AI systems to understand, trust, and reuse in answers.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          {result.methodology.notes.map((note) => (
            <li key={note} className="rounded-[1rem] bg-white/70 px-3 py-3">
              {note}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
