import { NextResponse } from "next/server";
import { aggregateScore } from "@/lib/aggregate-score";
import { analyzeWithOpenAI } from "@/lib/analyze-openai";
import { extractPage } from "@/lib/extract-page";
import { extractSignals } from "@/lib/extract-signals";
import { safeFetchHtml } from "@/lib/safe-fetch";
import { scoreDeterministic } from "@/lib/score-deterministic";
import { validateUrl } from "@/lib/validate-url";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    const { normalizedUrl } = validateUrl(body.url);
    const fetched = await safeFetchHtml(normalizedUrl);
    const page = extractPage(fetched.html, fetched.finalUrl);
    const signals = extractSignals(page);
    const deterministic = scoreDeterministic(page, signals);
    const ai = await analyzeWithOpenAI(page, signals, deterministic);
    const result = aggregateScore(normalizedUrl, deterministic, ai);

    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong while analyzing the page.";

    return NextResponse.json(
      {
        error: {
          code: "ANALYZE_FAILED",
          message,
        },
      },
      { status: 400 },
    );
  }
}
