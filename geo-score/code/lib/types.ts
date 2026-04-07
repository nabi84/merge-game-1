export type CategoryKey =
  | "contentClarity"
  | "answerability"
  | "structureReadability"
  | "authorityTrust"
  | "technicalAccessibility"
  | "citationReadiness";

export type CategoryScore = {
  score: number;
  summary: string;
  issues: string[];
};

export type Recommendation = {
  title: string;
  priority: "High" | "Medium" | "Low";
  impact: number;
  whyItMatters: string;
  howToFix: string;
};

export type GeoResult = {
  url: string;
  normalizedUrl: string;
  overallScore: number;
  label: "Poor" | "Fair" | "Good" | "Strong" | "Excellent";
  categories: Record<CategoryKey, CategoryScore>;
  strengths: string[];
  weaknesses: string[];
  recommendations: Recommendation[];
  answerabilityPreview: {
    answersWell: string[];
    answersPoorly: string[];
    summary: string;
  };
  methodology: {
    deterministicWeight: number;
    aiWeight: number;
    notes: string[];
  };
};

export type ExtractedPage = {
  url: string;
  finalUrl: string;
  title: string | null;
  metaDescription: string | null;
  canonical: string | null;
  lang: string | null;
  h1s: string[];
  headings: { level: number; text: string }[];
  paragraphs: string[];
  lists: string[][];
  tables: string[][];
  internalLinks: string[];
  externalLinks: string[];
  schemaTypes: string[];
  authorCues: string[];
  dateCues: string[];
  bodyText: string;
  topText: string;
};

export type PageSignals = {
  hasTitle: boolean;
  hasMetaDescription: boolean;
  hasCanonical: boolean;
  hasLang: boolean;
  hasSingleH1: boolean;
  headingCount: number;
  wordCount: number;
  paragraphCount: number;
  avgParagraphWords: number;
  listCount: number;
  tableCount: number;
  externalLinkCount: number;
  internalLinkCount: number;
  citationCount: number;
  faqLikeSections: number;
  hasAuthorCue: boolean;
  hasDateCue: boolean;
  schemaTypeCount: number;
  summaryNearTop: boolean;
};

export type DeterministicAnalysis = {
  categories: Record<CategoryKey, CategoryScore>;
};

export type AiGeoAnalysis = {
  categoryScores: Record<CategoryKey, number>;
  strengths: string[];
  weaknesses: string[];
  recommendations: Recommendation[];
  answerabilityPreview: {
    answersWell: string[];
    answersPoorly: string[];
    summary: string;
  };
};
