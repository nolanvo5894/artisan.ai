# artisan.ai

AI-powered proposal platform for creative businesses.

Customers describe what they need, and AI generates 3 tailored proposals with pricing from the business's catalog — in seconds.

## Key Features

- **Multi-tenant storefronts** — Each business gets its own branded page at `/b/{slug}`
- **AI proposal generation** — Powered by Gemini; produces 3 tiered options (budget, mid, premium) with descriptions and pricing
- **Owner dashboard** — View incoming proposals, manage catalog, track status
- **Catalog management** — Upload pricing via CSV, JSON, Markdown, or plain text
- **AI image generation** — Visual mockups accompany each proposal option

## Demo Businesses

| Business | Type | Slug |
|----------|------|------|
| Sweet Gradient Bakery | Bakery | `sweet-gradient-bakery` |
| Lens & Light Studio | Photography | `lens-and-light-studio` |
| Bloom & Vine Florals | Florist | `bloom-and-vine-florals` |
| Pixel & Thread Prints | Print Shop | `pixel-and-thread-prints` |
| Golden Hour Events | Event Entertainment | `golden-hour-events` |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: SQLite (via better-sqlite3)
- **AI**: Gemini API (proposal generation + image generation)
- **Styling**: Tailwind CSS 4
- **Language**: TypeScript

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set environment variables

Create a `.env` file:

```
GEMINI_API_KEY=your-gemini-api-key
```

Optional (for knowledge base features):

```
DO_API_TOKEN=your-digitalocean-api-token
KB_UUID=your-knowledge-base-uuid
MODEL_ACCESS_KEY=your-model-access-key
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
lib/                    # Database, AI clients, utilities
scripts/                # Seed scripts
```
