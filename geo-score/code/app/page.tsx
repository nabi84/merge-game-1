"use client";

import { useState } from "react";
import { AnswerabilityPreview } from "@/components/answerability-preview";
import { CategoryBreakdown } from "@/components/category-breakdown";
import { ErrorState } from "@/components/error-state";
import { LoadingSteps } from "@/components/loading-steps";
import { RecommendationsList } from "@/components/recommendations-list";
import { ScoreHero } from "@/components/score-hero";
import { StrengthsWeaknesses } from "@/components/strengths-weaknesses";
import { UrlForm } from "@/components/url-form";
import { GeoResult } from "@/lib/types";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<GeoResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    setResult(null);

    if (!url.trim()) {
      setError("Add a public URL to analyze.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      const data = (await response.json()) as { result?: GeoResult; error?: { message: string } };

      if (!response.ok || !data.result) {
        throw new Error(data.error?.message || "Analysis failed.");
      }

      setResult(data.result);
    } catch (submissionError) {
      const message =
        submissionError instanceof Error ? submissionError.message : "Analysis failed.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[36rem] grid-wash opacity-40" />
      <div className="pointer-events-none absolute left-[-8rem] top-32 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl" />
      <div className="pointer-events-none absolute right-[-5rem] top-16 h-80 w-80 rounded-full bg-orange-200/35 blur-3xl" />

      <div className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <section className="rounded-[2rem] border border-white/70 bg-white/55 p-6 shadow-panel backdrop-blur-xl sm:p-8 lg:p-10">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-teal-800">
                <span className="h-2 w-2 rounded-full bg-coral" />
                Generative Engine Optimization
              </div>
              <h1 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                Give every page a sharper
                <span className="font-body ml-3 italic text-teal-800">AI visibility score.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl">
                GEO Score audits any public page for answer clarity, structure, trust signals, and
                citation readiness so you can improve how AI systems understand and reuse your
                content.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-700">
                <span className="rounded-full border border-slate-200 bg-white/80 px-4 py-2">Single-page audits</span>
                <span className="rounded-full border border-slate-200 bg-white/80 px-4 py-2">Deterministic + AI scoring</span>
                <span className="rounded-full border border-slate-200 bg-white/80 px-4 py-2">No database required</span>
              </div>
            </div>

            <div className="halo-panel max-w-md rounded-[1.75rem] border border-slate-200 bg-[#0f172a] p-6 text-white shadow-panel">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">What the score means</p>
              <p className="mt-4 text-base leading-7 text-slate-100">
                A GEO score estimates how easy it is for AI systems to understand, trust,
                summarize, and reuse your page in generated answers.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Clarity</p>
                  <p className="mt-2 text-lg font-semibold">01</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Trust</p>
                  <p className="mt-2 text-lg font-semibold">02</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Reuse</p>
                  <p className="mt-2 text-lg font-semibold">03</p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-slate-300">
                It is not an official ranking from ChatGPT or any other platform. It is an
                explainable estimate based on page signals and AI-assisted review.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white/80 p-5 shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Lens</p>
            <p className="mt-3 text-2xl font-semibold text-slate-950">Page-level AI readiness</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Evaluate one URL at a time with a methodology that can be explained to marketers, writers, and engineers.</p>
          </div>
          <div className="rounded-[1.5rem] border border-slate-200 bg-white/80 p-5 shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Output</p>
            <p className="mt-3 text-2xl font-semibold text-slate-950">Score, evidence, and fixes</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Turn a fuzzy AI visibility problem into concrete issues, strengths, and prioritized next actions.</p>
          </div>
          <div className="rounded-[1.5rem] border border-slate-200 bg-white/80 p-5 shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Positioning</p>
            <p className="mt-3 text-2xl font-semibold text-slate-950">Built for launch demos</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">A polished single-screen audit experience that feels like a product, not an internal utility.</p>
          </div>
        </section>

        <section className="mt-8">
          <UrlForm url={url} setUrl={setUrl} onSubmit={onSubmit} isLoading={isLoading} />
        </section>

        <section className="mt-8">
          {error ? <ErrorState message={error} /> : null}
          {isLoading ? <LoadingSteps /> : null}
        </section>

        {result ? (
          <section id="results" className="mt-10 space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Analysis Results</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950 sm:text-4xl">A launch-ready readout for AI visibility.</h2>
              </div>
              <p className="max-w-xl text-sm leading-6 text-slate-600">
                Review the score, diagnose weak spots, and hand the recommendation list directly to content or product teams.
              </p>
            </div>
            <ScoreHero result={result} />
            <CategoryBreakdown result={result} />
            <StrengthsWeaknesses result={result} />
            <RecommendationsList result={result} />
            <AnswerabilityPreview result={result} />
          </section>
        ) : null}
      </div>
    </main>
  );
}
