"use client";

type UrlFormProps = {
  url: string;
  setUrl: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
};

export function UrlForm({ url, setUrl, onSubmit, isLoading }: UrlFormProps) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white/90 p-4 shadow-panel sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <label className="block text-sm font-medium text-slate-700" htmlFor="url">
          Public page URL
        </label>
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Paste a page and run a live GEO audit</p>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          id="url"
          type="url"
          placeholder="https://example.com/blog/what-is-geo"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className="min-w-0 flex-1 rounded-[1.25rem] border border-slate-300 bg-slate-50 px-5 py-4 text-base text-slate-900 outline-none ring-0 transition focus:border-teal-700 focus:bg-white"
          disabled={isLoading}
          onKeyDown={(event) => {
            if (event.key === "Enter") onSubmit();
          }}
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading}
          className="rounded-[1.25rem] bg-ink px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {isLoading ? "Analyzing..." : "Analyze GEO"}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-500">
        <span className="rounded-full bg-slate-100 px-3 py-1">Answer clarity</span>
        <span className="rounded-full bg-slate-100 px-3 py-1">Trust signals</span>
        <span className="rounded-full bg-slate-100 px-3 py-1">Citation readiness</span>
      </div>
    </div>
  );
}
