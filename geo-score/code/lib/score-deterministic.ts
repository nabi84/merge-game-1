import { CATEGORY_LABELS } from "@/lib/constants";
import { CategoryKey, CategoryScore, DeterministicAnalysis, ExtractedPage, PageSignals } from "@/lib/types";

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function makeCategory(score: number, summary: string, issues: string[]): CategoryScore {
  return {
    score: clamp(score),
    summary,
    issues: issues.slice(0, 4),
  };
}

export function scoreDeterministic(page: ExtractedPage, signals: PageSignals): DeterministicAnalysis {
  const categories: Record<CategoryKey, CategoryScore> = {
    contentClarity: makeCategory(
      35 +
        (signals.hasTitle ? 15 : 0) +
        (signals.hasSingleH1 ? 12 : 0) +
        (signals.summaryNearTop ? 18 : 0) +
        Math.min(signals.headingCount * 3, 20),
      "Measures whether the page quickly explains what it is about.",
      [
        ...(!signals.hasSingleH1 ? ["Use one clear H1 that describes the page topic."] : []),
        ...(!signals.summaryNearTop ? ["Add a concise opening summary near the top of the page."] : []),
        ...(signals.headingCount < 3 ? ["Expand the content with clearer section headings."] : []),
      ],
    ),
    answerability: makeCategory(
      25 +
        Math.min(signals.paragraphCount * 4, 20) +
        Math.min(signals.listCount * 8, 16) +
        Math.min(signals.faqLikeSections * 14, 14) +
        (signals.wordCount > 500 ? 15 : 0) +
        (signals.avgParagraphWords > 140 ? -10 : 10),
      "Measures how easily an AI system can form a direct answer from the content.",
      [
        ...(signals.faqLikeSections === 0 ? ["Add FAQ-style sections or explicit question-based headings."] : []),
        ...(signals.listCount === 0 ? ["Use lists to make key takeaways easier to extract."] : []),
        ...(signals.wordCount < 350 ? ["Add more substance so the page can answer more nuanced questions."] : []),
      ],
    ),
    structureReadability: makeCategory(
      30 +
        Math.min(signals.headingCount * 4, 24) +
        Math.min(signals.listCount * 6, 18) +
        Math.min(signals.tableCount * 8, 8) +
        (signals.avgParagraphWords >= 40 && signals.avgParagraphWords <= 120 ? 20 : 6),
      "Measures whether the page is organized into reusable, readable chunks.",
      [
        ...(signals.headingCount < 3 ? ["Break long sections into clearer heading levels."] : []),
        ...(signals.avgParagraphWords > 140 ? ["Shorten dense paragraphs to improve scanability."] : []),
        ...(signals.listCount === 0 ? ["Add bullet points for key facts, steps, or comparisons."] : []),
      ],
    ),
    authorityTrust: makeCategory(
      20 +
        (signals.hasAuthorCue ? 20 : 0) +
        (signals.hasDateCue ? 15 : 0) +
        Math.min(signals.citationCount * 8, 24) +
        Math.min(signals.schemaTypeCount * 6, 18),
      "Measures evidence that the page is attributable, current, and trustworthy.",
      [
        ...(!signals.hasAuthorCue ? ["Show authorship or company ownership more clearly."] : []),
        ...(!signals.hasDateCue ? ["Add a publish date or last updated date."] : []),
        ...(signals.citationCount === 0 ? ["Cite reputable sources for factual claims."] : []),
      ],
    ),
    technicalAccessibility: makeCategory(
      25 +
        (signals.hasTitle ? 15 : 0) +
        (signals.hasMetaDescription ? 12 : 0) +
        (signals.hasCanonical ? 12 : 0) +
        (signals.hasLang ? 8 : 0) +
        Math.min(signals.schemaTypeCount * 7, 21) +
        (signals.wordCount > 200 ? 7 : 0),
      "Measures whether the page exposes useful structural signals to machines.",
      [
        ...(!signals.hasMetaDescription ? ["Add a meta description summarizing the page intent."] : []),
        ...(!signals.hasCanonical ? ["Add a canonical URL to reduce ambiguity."] : []),
        ...(!signals.hasLang ? ["Set the document language in the HTML tag."] : []),
      ],
    ),
    citationReadiness: makeCategory(
      20 +
        (signals.summaryNearTop ? 16 : 0) +
        Math.min(signals.citationCount * 8, 24) +
        Math.min(signals.listCount * 6, 12) +
        (signals.avgParagraphWords <= 120 ? 14 : 4) +
        (signals.wordCount > 450 ? 14 : 6),
      "Measures whether the page contains concise, attributable material an AI can reuse.",
      [
        ...(!signals.summaryNearTop ? ["Front-load a concise definition or key claim."] : []),
        ...(signals.citationCount === 0 ? ["Back important claims with external references."] : []),
        ...(signals.avgParagraphWords > 140 ? ["Tighten long passages so the best snippets are easier to quote."] : []),
      ],
    ),
  };

  for (const key of Object.keys(categories) as CategoryKey[]) {
    categories[key].summary = `${CATEGORY_LABELS[key]}: ${categories[key].summary}`;
  }

  if (!page.bodyText || signals.wordCount < 120) {
    for (const key of Object.keys(categories) as CategoryKey[]) {
      categories[key].score = Math.min(categories[key].score, 45);
      categories[key].issues.unshift("The page has limited extractable text, which reduces confidence.");
    }
  }

  return { categories };
}
