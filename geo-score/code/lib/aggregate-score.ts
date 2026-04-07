import { CATEGORY_WEIGHTS, MODEL_WEIGHTS } from "@/lib/constants";
import { AiGeoAnalysis, CategoryKey, DeterministicAnalysis, GeoResult } from "@/lib/types";

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function scoreLabel(score: number): GeoResult["label"] {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Strong";
  if (score >= 60) return "Good";
  if (score >= 40) return "Fair";
  return "Poor";
}

export function aggregateScore(
  url: string,
  deterministic: DeterministicAnalysis,
  ai: AiGeoAnalysis,
): GeoResult {
  const categories = {} as GeoResult["categories"];
  let overallScore = 0;

  for (const key of Object.keys(CATEGORY_WEIGHTS) as CategoryKey[]) {
    const blended = clamp(
      deterministic.categories[key].score * MODEL_WEIGHTS.deterministic +
        ai.categoryScores[key] * MODEL_WEIGHTS.ai,
    );

    categories[key] = {
      score: blended,
      summary: deterministic.categories[key].summary,
      issues: deterministic.categories[key].issues,
    };

    overallScore += blended * CATEGORY_WEIGHTS[key];
  }

  const recommendations = [...ai.recommendations].sort((a, b) => {
    const priorityWeight = { High: 3, Medium: 2, Low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority] || b.impact - a.impact;
  });

  return {
    url,
    normalizedUrl: url,
    overallScore: clamp(overallScore),
    label: scoreLabel(overallScore),
    categories,
    strengths: ai.strengths.slice(0, 5),
    weaknesses: ai.weaknesses.slice(0, 5),
    recommendations: recommendations.slice(0, 5),
    answerabilityPreview: ai.answerabilityPreview,
    methodology: {
      deterministicWeight: MODEL_WEIGHTS.deterministic,
      aiWeight: MODEL_WEIGHTS.ai,
      notes: [
        "Scores blend deterministic page checks with AI-assisted qualitative review.",
        "This is an estimate of AI-readiness, not an official ranking from any AI platform.",
      ],
    },
  };
}
