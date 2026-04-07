# GEO Score

GEO Score is a stateless Next.js application that analyzes a public URL and estimates how ready that page is for Generative Engine Optimization.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- OpenAI for qualitative GEO analysis
- No database

## Local setup

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add `OPENAI_API_KEY` if you want AI-generated recommendations.
5. Start the app with `npm run dev`.

If no `OPENAI_API_KEY` is configured, the app still works with deterministic scoring and fallback recommendations.

## Current MVP capabilities

- Analyze one public HTML URL at a time
- Extract headings, paragraphs, metadata, links, and schema hints
- Score six GEO categories
- Generate strengths, weaknesses, and prioritized recommendations
- Return an answerability preview

## Important note

This score is an estimate of AI-readiness, not an official ranking from ChatGPT or any other AI platform.
