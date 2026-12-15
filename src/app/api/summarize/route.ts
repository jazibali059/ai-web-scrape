import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

const MAX_TEXT_LENGTH = 12000;

function extractMainText(html: string): { title: string; text: string } {
  const $ = cheerio.load(html);
  const title = $("title").first().text().trim() || "Untitled Page";

  $("script, style, noscript, svg, iframe, nav, footer, aside").remove();

  const mainContent =
    $("main").text() || $("article").text() || $("body").text() || "";

  const cleanedText = mainContent.replace(/\s+/g, " ").trim();
  return {
    title,
    text: cleanedText.slice(0, MAX_TEXT_LENGTH),
  };
}

async function summarizeWithGemini(
  title: string,
  text: string,
  apiKey: string
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const prompt = `Summarize the following webpage clearly and concisely in 3-5 bullet points or a short paragraph. Focus on the main topic and key takeaways.\n\nPage Title: ${title}\n\nContent:\n${text}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const summary = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!summary) {
    throw new Error("Gemini API returned an empty summary.");
  }

  return summary.trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      return NextResponse.json(
        { error: "Please provide a URL." },
        { status: 400 }
      );
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format. Include http:// or https://." },
        { status: 400 }
      );
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { error: "Only HTTP and HTTPS URLs are supported." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Server is missing GEMINI_API_KEY. Add it to .env.local to enable AI summarization.",
        },
        { status: 500 }
      );
    }

    const pageResponse = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AIWebScraper/1.0; +https://example.com)",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!pageResponse.ok) {
      return NextResponse.json(
        {
          error: `Failed to fetch webpage (HTTP ${pageResponse.status}).`,
        },
        { status: 502 }
      );
    }

    const html = await pageResponse.text();
    const { title, text } = extractMainText(html);

    if (!text || text.length < 40) {
      return NextResponse.json(
        {
          error:
            "Could not extract enough readable text from this page. It may require JavaScript rendering.",
        },
        { status: 422 }
      );
    }

    const summary = await summarizeWithGemini(title, text, apiKey);

    return NextResponse.json({
      url: parsedUrl.toString(),
      title,
      summary,
      charCount: text.length,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "An unexpected error occurred.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
