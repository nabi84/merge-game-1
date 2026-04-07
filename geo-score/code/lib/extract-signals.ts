import { ExtractedPage, PageSignals } from "@/lib/types";

function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}

export function extractSignals(page: ExtractedPage): PageSignals {
  const paragraphWordCounts = page.paragraphs.map(countWords);
  const avgParagraphWords =
    paragraphWordCounts.length > 0
      ? Math.round(
          paragraphWordCounts.reduce((sum, value) => sum + value, 0) / paragraphWordCounts.length,
        )
      : 0;

  const faqLikeSections = page.headings.filter(({ text }) =>
    /\b(faq|frequently asked questions|questions|common questions)\b/i.test(text),
  ).length;

  const citationCount = page.externalLinks.filter((link) => !link.includes("twitter.com")).length;

  const summaryNearTop =
    Boolean(page.metaDescription) ||
    page.paragraphs.some((paragraph, index) => index < 2 && countWords(paragraph) >= 25);

  return {
    hasTitle: Boolean(page.title),
    hasMetaDescription: Boolean(page.metaDescription),
    hasCanonical: Boolean(page.canonical),
    hasLang: Boolean(page.lang),
    hasSingleH1: page.h1s.length === 1,
    headingCount: page.headings.length,
    wordCount: countWords(page.bodyText),
    paragraphCount: page.paragraphs.length,
    avgParagraphWords,
    listCount: page.lists.length,
    tableCount: page.tables.length,
    externalLinkCount: page.externalLinks.length,
    internalLinkCount: page.internalLinks.length,
    citationCount,
    faqLikeSections,
    hasAuthorCue: page.authorCues.length > 0,
    hasDateCue: page.dateCues.length > 0,
    schemaTypeCount: page.schemaTypes.length,
    summaryNearTop,
  };
}
