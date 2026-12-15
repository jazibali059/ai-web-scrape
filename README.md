# AI Web Scraper & Summarizer

A full-stack Next.js application that takes any webpage URL, scrapes its main HTML text content, and generates a concise summary using the free Google Gemini API.

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, CSS
- **Backend:** Next.js API Route (`POST /api/summarize`)
- **Scraping:** `fetch` + `cheerio`
- **AI:** Google Gemini API (`gemini-3.5-flash-lite` free tier)

## Prerequisites

- Node.js 18+ and npm
- A free Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

## Running Locally

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Create a `.env.local` file in the root of the project (`ai-web-scraper/.env.local`):

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

   You can copy `.env.example` as a starting point:

   ```bash
   cp .env.example .env.local
   ```

3. **Start the development server (runs both frontend and backend):**

   ```bash
   npm run dev
   ```

4. **Open the app:**

   Visit [http://localhost:3000](http://localhost:3000) in your browser, paste any URL, and click **Summarize**.

## Deploying to Vercel

1. Push this repository to a public GitHub repository.
2. Import the repository in [Vercel](https://vercel.com).
3. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables**.
4. Deploy.
