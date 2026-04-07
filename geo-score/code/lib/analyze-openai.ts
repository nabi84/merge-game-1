import OpenAI from "openai";
import { AiGeoAnalysis, DeterministicAnalysis, ExtractedPage, PageSignals } from "@/lib/types";
import { buildGeoAnalysisPrompt } from "@/prompts/geo-analysis";

function fallbackAnalysis(
  page: ExtractedPage,
  signals: PageSignals,
  deterministic: DeterministicAnalysis,
): AiGeoAnalysis {
  const weaknesses = [
    ...(!signals.summaryNearTop ? ["The page does not appear to front-load a short summary for AI systems to reuse."] : []),
    ...(!signals.hasAuthorCue ? ["Trust signals are limited because authorship is not clearly surfaced."] : []),
    ...(signals.citationCount === 0 ? ["The content would be more citeable with linked sources or references."] : []),
  ];

  const strengths = [
    ...(signals.hasSingleH1 ? ["The page has a focused primary heading."] : []),
    ...(signals.listCount > 0 ? ["List formatting makes key takeaways easier to extract."] : []),
    ...(signals.wordCount > 500 ? ["The page has enough content depth to answer more than a superficial query."] : []),
  ];

  return {
    categoryScores: Object.fromEntries(
      Object.entries(deterministic.categories).map(([key, value]) => [key, value.score]),
    ) as AiGeoAnalysis["categoryScores"],
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 4),
    recommendations: [
      {
        title: "Add a short answer-first introduction",
        priority: "High",
        impact: 9,
        whyItMatters: "AI systems favor pages that explain their core point immediately.",
        howToFix: "Add a 2-3 sentence summary at the top that defines the topic and key takeaway.",
      },
      {
        title: "Strengthen citation and trust signals",
        priority: "Medium",
        impact: 7,
        whyItMatters: "Pages with visible sources and ownership are easier to trust and reuse.",
        howToFix: "Add a visible author or organization line, update date, and supporting references where claims are factual.",
      },
      {
        title: "Expand answer-oriented structure",
        priority: "Medium",
        impact: 6,
        whyItMatters: "Question-led headings and concise lists help LLMs map user prompts to your content.",
        howToFix: "Introduce FAQ sections or sections phrased around common user questions.",
      },
    ],
    answerabilityPreview: {
      answersWell: page.headings.slice(0, 3).map((heading) => heading.text).filter(Boolean),
      answersPoorly: [
        "Specific comparison questions that need sourced facts",
        "Questions about recency if no visible update date is present",
      ],
      summary:
        "This page can likely support broad topical answers, but stronger summaries, sourcing, and explicit Q&A formatting would improve reuse by AI systems.",
    },
  };
}

export async function analyzeWithOpenAI(
  page: ExtractedPage,
  signals: PageSignals,
  deterministic: DeterministicAnalysis,
) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  if (!apiKey) {
    return fallbackAnalysis(page, signals, deterministic);
  }

  const client = new OpenAI({ apiKey });

  const response = await client.responses.create({
    model,
    input: buildGeoAnalysisPrompt(page, signals, deterministic),
    text: {
      format: {
        type: "json_schema",
        name: "geo_analysis",
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["categoryScores", "strengths", "weaknesses", "recommendations", "answerabilityPreview"],
          properties: {
            categoryScores: {
              type: "object",
              additionalProperties: false,
              required: [
                "contentClarity",
                "answerability",
                "structureReadability",
                "authorityTrust",
                "technicalAccessibility",
                "citationReadiness",
              ],
              properties: {
                contentClarity: { type: "number" },
                answerability: { type: "number" },
                structureReadability: { type: "number" },
                authorityTrust: { type: "number" },
                technicalAccessibility: { type: "number" },
                citationReadiness: { type: "number" },
              },
            },
            strengths: { type: "array", items: { type: "string" } },
            weaknesses: { type: "array", items: { type: "string" } },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["title", "priority", "impact", "whyItMatters", "howToFix"],
                properties: {
                  title: { type: "string" },
                  priority: { type: "string", enum: ["High", "Medium", "Low"] },
                  impact: { type: "number" },
                  whyItMatters: { type: "string" },
                  howToFix: { type: "string" },
                },
              },
            },
            answerabilityPreview: {
              type: "object",
              additionalProperties: false,
              required: ["answersWell", "answersPoorly", "summary"],
              properties: {
                answersWell: { type: "array", items: { type: "string" } },
                answersPoorly: { type: "array", items: { type: "string" } },
                summary: { type: "string" },
              },
            },
          },
        },
      },
    },
  });

  const content = response.output_text;
  if (!content) {
    return fallbackAnalysis(page, signals, deterministic);
  }

  return JSON.parse(content) as AiGeoAnalysis;
}
