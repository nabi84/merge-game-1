import * as cheerio from "cheerio";
import { ExtractedPage } from "@/lib/types";

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function extractPage(html: string, finalUrl: string): ExtractedPage {
  const $ = cheerio.load(html);

  $("script, style, noscript, svg, iframe").remove();

  const title = cleanText($("title").first().text()) || null;
  const metaDescription =
    cleanText($('meta[name="description"]').attr("content") ?? "") || null;
  const canonical = cleanText($('link[rel="canonical"]').attr("href") ?? "") || null;
  const lang = cleanText($("html").attr("lang") ?? "") || null;

  const h1s = $("h1")
    .map((_, el) => cleanText($(el).text()))
    .get()
    .filter(Boolean);

  const headings = $("h1, h2, h3, h4")
    .map((_, el) => ({
      level: Number(el.tagName.slice(1)),
      text: cleanText($(el).text()),
    }))
    .get()
    .filter((item) => item.text);

  const paragraphs = $("main p, article p, body p")
    .map((_, el) => cleanText($(el).text()))
    .get()
    .filter((text) => text.length > 40);

  const lists: string[][] = [];
  $("ul, ol").each((_, el) => {
    const items = $(el)
      .find("li")
      .map((__, li) => cleanText($(li).text()))
      .get()
      .filter(Boolean);

    if (items.length > 0) {
      lists.push(items);
    }
  });

  const tables: string[][] = [];
  $("table").each((_, table) => {
    const rows = $(table)
      .find("tr")
      .map((__, row) =>
        cleanText(
          $(row)
            .find("th, td")
            .map((___, cell) => $(cell).text())
            .get()
            .join(" | "),
        ),
      )
      .get()
      .filter(Boolean);

    if (rows.length > 0) {
      tables.push(rows);
    }
  });

  const baseHost = new URL(finalUrl).hostname;
  const links = $("a[href]")
    .map((_, el) => cleanText($(el).attr("href") ?? ""))
    .get()
    .filter(Boolean);

  const absoluteLinks = links
    .map((href) => {
      try {
        return new URL(href, finalUrl).toString();
      } catch {
        return null;
      }
    })
    .filter((link): link is string => Boolean(link));

  const internalLinks = absoluteLinks.filter((href) => new URL(href).hostname === baseHost);
  const externalLinks = absoluteLinks.filter((href) => new URL(href).hostname !== baseHost);

  const schemaTypes = $('script[type="application/ld+json"]')
    .map((_, el) => {
      const text = $(el).text();
      const matches = [...text.matchAll(/"@type"\s*:\s*"([^"]+)"/g)];
      return matches.map((match) => match[1]);
    })
    .get()
    .flat()
    .filter(Boolean);

  const bodyText = cleanText($("body").text());
  const topText = cleanText(
    $("main, article, body")
      .first()
      .text()
      .split(/\s+/)
      .slice(0, 180)
      .join(" "),
  );

  const authorCues = [bodyText.match(/\bby\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g) ?? []].flat();
  const dateCues = [
    ...(bodyText.match(/\b(?:updated|published|last updated)\b.{0,40}/gi) ?? []),
    ...(bodyText.match(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2},\s+\d{4}\b/gi) ?? []),
  ];

  return {
    url: finalUrl,
    finalUrl,
    title,
    metaDescription,
    canonical,
    lang,
    h1s,
    headings,
    paragraphs,
    lists,
    tables,
    internalLinks,
    externalLinks,
    schemaTypes,
    authorCues,
    dateCues,
    bodyText,
    topText,
  };
}
