import { CategoryKey } from "@/lib/types";

export const CATEGORY_WEIGHTS: Record<CategoryKey, number> = {
  contentClarity: 0.2,
  answerability: 0.2,
  structureReadability: 0.15,
  authorityTrust: 0.15,
  technicalAccessibility: 0.15,
  citationReadiness: 0.15,
};

export const MODEL_WEIGHTS = {
  deterministic: 0.6,
  ai: 0.4,
} as const;

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  contentClarity: "Content Clarity",
  answerability: "Answerability",
  structureReadability: "Structure & Readability",
  authorityTrust: "Authority & Trust",
  technicalAccessibility: "Technical Accessibility",
  citationReadiness: "Citation Readiness",
};
