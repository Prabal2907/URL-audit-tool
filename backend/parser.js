import * as cheerio from "cheerio";

/**
 * Parses raw HTML markup and extracts SEO & accessibility metrics.
 * @param {string} html Raw HTML string
 * @returns {Object} Audit metrics object
 */
export function parseHtml(html) {
  if (typeof html !== "string") {
    throw new Error("Invalid HTML input: expected a string.");
  }

  const $ = cheerio.load(html);

  // 1. Title Tag
  const title = $("title").first().text().trim() || "No title tag found";

  // 2. Meta Description (with OpenGraph fallback)
  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() ||
    $('meta[property="og:description"]').attr("content")?.trim() ||
    "No meta description found";

  // 3. H1 Count
  const h1Count = $("h1").length;

  // 4. Missing Alt Images
  const imagesMissingAlt = $("img").filter((_, el) => {
    const alt = $(el).attr("alt");
    return alt === undefined || alt.trim() === "";
  }).length;

  // 5. Word Count (Clean non-visible elements first)
  const $clean = cheerio.load(html);
  $clean("script, style, noscript, svg, iframe, code").remove();
  const cleanText = $clean("body").text().replace(/\s+/g, " ").trim();
  const wordCount = cleanText ? cleanText.split(" ").length : 0;

  return {
    title,
    metaDescription,
    h1Count,
    imagesMissingAlt,
    wordCount,
  };
}
