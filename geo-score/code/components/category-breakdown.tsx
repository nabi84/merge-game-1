import { CATEGORY_LABELS } from "@/lib/constants";
import { GeoResult, CategoryKey } from "@/lib/types";

export function CategoryBreakdown({ result }: { result: GeoResult }) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {(Object.keys(result.categories) as CategoryKey[]).map((key) => {
        const category = result.categories[key];
        const tone =
          category.score >= 75
            ? "from-teal-50 to-white border-teal-100"
            : category.score >= 55
              ? "from-amber-50 to-white border-amber-100"
              : "from-rose-50 to-white border-rose-100";
        return (
          <article key={key} className={`rounded-[1.75rem] border bg-gradient-to-br p-5 shadow-panel ${tone}`}>
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-lg font-semibold text-slate-900">{CATEGORY_LABELS[key]}</h3>
              <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm">
                {category.score}
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{category.summary}</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              {category.issues.map((issue) => (
                <li key={issue} className="rounded-[1rem] bg-white/85 px-3 py-2">
                  {issue}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}
