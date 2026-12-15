"use client";

import { FormEvent, useState } from "react";

interface SummarizeResult {
  url: string;
  title: string;
  summary: string;
  charCount: number;
}

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SummarizeResult | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to summarize the webpage.");
        return;
      }

      setResult(data);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <header className="header">
        <h1>AI Web Scraper</h1>
        <p>Paste any webpage URL to extract its main content and get an AI summary.</p>
      </header>

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="url"
          className="input"
          placeholder="https://example.com/article"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          disabled={loading}
        />
        <button type="submit" className="button" disabled={loading || !url.trim()}>
          {loading ? "Summarizing..." : "Summarize"}
        </button>
      </form>

      {loading && <div className="status">Loading... Scraping page and generating summary.</div>}

      {error && <div className="error">{error}</div>}

      {result && (
        <section className="card">
          <h2 className="card-title">{result.title}</h2>
          <p className="card-meta">
            Source: {result.url} &middot; Extracted {result.charCount.toLocaleString()} characters
          </p>
          <div className="card-summary">{result.summary}</div>
        </section>
      )}
    </main>
  );
}
