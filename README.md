# artisan.ai

AI-powered proposal platform for creative businesses — built on **DigitalOcean Gradient AI Platform**.

Customers describe what they need, and AI generates 3 tailored proposals with pricing from the business's catalog — in seconds.

## Built with DigitalOcean Gradient AI

artisan.ai is powered end-to-end by [DigitalOcean Gradient AI Platform](https://docs.digitalocean.com/products/gradient-ai-platform/):

- **Serverless Inference (LLM)** — Proposal generation via Gradient's hosted `openai-gpt-oss-120b` model through the OpenAI-compatible `/v1/` endpoint (`inference.do-ai.run`). Zero infrastructure to manage — just send requests.
- **Serverless Inference (Image)** — Visual mockup generation via Gradient's hosted `fal-ai/flux/schnell` model through the async invoke API. Each proposal option gets a studio-quality product photo generated on-demand.
- **Knowledge Bases (RAG)** — Each business's catalog, pricing rules, and style guides are indexed into a Gradient Knowledge Base. When a customer request comes in, we retrieve the most relevant catalog context via the KB retrieval API (`kbaas.do-ai.run`) before generating proposals. New businesses get a KB created automatically via the API.
- **Gemini API** — Grounded search via Gemini 2.5 Flash with Google Search tool for real-time trend research (styles, colors, popular approaches).

### How the AI pipeline works

```
Customer message
    → Retrieve relevant catalog context from Gradient Knowledge Base (RAG)
    → Fetch real-time trends via Gemini grounded search
    → Send context + trends + request to Gradient Serverless Inference (LLM)
    → LLM returns 3 structured proposal options (JSON)
    → Generate visual mockups via Gradient Serverless Inference (fal-ai/flux/schnell)
    → Display proposals to customer
```

## Key Features

- **Multi-tenant storefronts** — Each business gets its own branded page at `/b/{slug}`
- **AI proposal generation** — 3 tiered options (budget, mid, premium) with descriptions and pricing
- **RAG-powered context** — Proposals are grounded in the business's actual catalog and pricing via Gradient Knowledge Bases
- **Real-time trend research** — Before crafting proposals, Gemini grounded search finds current styles, colors, and popular approaches so every proposal reflects what's trending right now
- **Owner dashboard** — View incoming proposals, manage catalog, track status
- **Catalog management** — Upload pricing via CSV, JSON, Markdown, or plain text; auto-synced to Knowledge Base
- **AI image generation** — Visual mockups via Gradient's fal-ai/flux/schnell model accompany each proposal option

## Demo Businesses

| Business | Type | Slug |
|----------|------|------|
| Sweet Gradient Bakery | Bakery | `sweet-gradient-bakery` |
| Lens & Light Studio | Photography | `lens-and-light-studio` |
| Bloom & Vine Florals | Florist | `bloom-and-vine-florals` |
| Pixel & Thread Prints | Print Shop | `pixel-and-thread-prints` |
| Golden Hour Events | Event Entertainment | `golden-hour-events` |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **AI Inference (LLM)** | DigitalOcean Gradient AI — Serverless Inference (`openai-gpt-oss-120b`) |
| **AI Inference (Image)** | DigitalOcean Gradient AI — Serverless Inference (`fal-ai/flux/schnell`) |
| **RAG / Knowledge** | DigitalOcean Gradient AI — Knowledge Bases |
| **Trend Research** | Gemini 2.5 Flash (grounded search) |
| **Framework** | Next.js 16 (App Router) |
| **Database** | SQLite (via better-sqlite3) |
| **Styling** | Tailwind CSS 4 |
| **Language** | TypeScript |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create a `.env` file:

```
# DigitalOcean Gradient AI (required for AI features)
DO_API_TOKEN=your-digitalocean-api-token
MODEL_ACCESS_KEY=your-gradient-model-access-key

# Gemini (for trend research via grounded search)
GEMINI_API_KEY=your-gemini-api-key

# Optional: pre-existing Knowledge Base for the demo bakery
KB_UUID=your-knowledge-base-uuid
```

### 3. Seed demo data

```bash
npx tsx scripts/seed-demo.ts        # Seeds the bakery business
npx tsx scripts/seed-businesses.ts   # Seeds 4 additional demo businesses
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
app/
  page.tsx              # Role selection (customer / owner)
  browse/               # Customer: browse all businesses
  owner/                # Owner: dashboard listing businesses
  setup/                # Owner: create a new business
  b/[slug]/             # Public storefront for a business
    dashboard/          # Owner dashboard for a specific business
  api/                  # API routes (businesses, proposals, images)
components/             # Shared UI components
data/                   # Bakery demo catalog files
lib/
  gradient.ts           # Gradient AI serverless inference + KB retrieval
  kb.ts                 # Knowledge Base CRUD (create, update, delete)
  gemini.ts             # Gemini grounded search (trend research)
  image.ts              # Gradient fal-ai/flux/schnell image generation
  db.ts                 # SQLite database layer
  prompts.ts            # System prompts for proposal generation
scripts/                # Seed scripts
```
