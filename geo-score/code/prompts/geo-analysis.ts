import { CATEGORY_LABELS } from "@/lib/constants";
import { DeterministicAnalysis, ExtractedPage, PageSignals } from "@/lib/types";

export function buildGeoAnalysisPrompt(
  page: ExtractedPage,
  signals: PageSignals,
  deterministic: DeterministicAnalysis,
) {
  return `
You are evaluating a single web page for Generative Engine Optimization readiness.
Only use the provided content and signals. Do not invent facts.

Return strict JSON with this shape:
{
  "categoryScores": {
    "contentClarity": number,
    "answerability": number,
    "structureReadability": number,
    "authorityTrust": number,
    "technicalAccessibility": number,
    "citationReadiness": number
  },
  "strengths": string[],
  "weaknesses": string[],
  "recommendations": [
    {
      "title": string,
      "priority": "High" | "Medium" | "Low",
      "impact": number,
      "whyItMatters": string,
      "howToFix": string
    }
  ],
  "answerabilityPreview": {
    "answersWell": string[],
    "answersPoorly": string[],
    "summary": string
  }
}

Category meanings:
${Object.entries(CATEGORY_LABELS)
  .map(([key, label]) => `- ${key}: ${label}`)
  .join("\n")}

URL: ${page.finalUrl}
Title: ${page.title ?? "None"}
Meta description: ${page.metaDescription ?? "None"}
Top text: ${page.topText || "None"}
Headings: ${page.headings.map((heading) => `${heading.level}:${heading.text}`).slice(0, 16).join(" | ")}
Sample paragraphs: ${page.paragraphs.slice(0, 6).join(" || ")}
Signals: ${JSON.stringify(signals)}
Deterministic categories: ${JSON.stringify(deterministic.categories)}
`;
}
