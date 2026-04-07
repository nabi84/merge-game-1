const steps = [
  "Fetching page",
  "Extracting content",
  "Scoring GEO signals",
  "Generating recommendations",
];

export function LoadingSteps() {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/75 p-6 shadow-panel">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Analysis in progress</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {steps.map((step, index) => (
          <div key={step} className="rounded-[1.25rem] border border-slate-200 bg-gradient-to-br from-slate-50 to-white px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Step {index + 1}</p>
            <p className="mt-2 text-sm text-slate-700">{step}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
