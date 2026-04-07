const MAX_HTML_BYTES = 1_500_000;
const FETCH_TIMEOUT_MS = 12000;

export async function safeFetchHtml(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "GEO Score Bot/0.1 (+https://example.com)",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`The page could not be fetched (${response.status}).`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      throw new Error("This URL does not appear to return an HTML page.");
    }

    const html = await response.text();
    if (html.length > MAX_HTML_BYTES) {
      throw new Error("The page is too large to analyze.");
    }

    return {
      finalUrl: response.url,
      html,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("The page took too long to respond.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
