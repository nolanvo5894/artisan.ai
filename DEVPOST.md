## Inspiration

Every creative small business — bakeries, florists, photographers, event planners — faces the same bottleneck: a customer sends a vague request like "I want something elegant for my friend's 30th birthday" and the owner spends 30-60 minutes crafting a custom proposal with pricing, only for half of them to never respond.

We wanted to flip that. What if the AI could do the heavy lifting — understand the vague request, research what's trending right now, pull from the business's real catalog and pricing, generate three beautiful proposals with mockup images, and present them to the customer in seconds? The owner just reviews and approves.

That's artisan.ai: an AI-powered proposal agent for creative businesses, built entirely on DigitalOcean Gradient AI Platform.

## What it does

A customer visits a business's storefront (e.g., `/b/sweet-gradient-bakery`), describes what they want in plain language, and artisan.ai does the rest:

1. **Retrieves** the business's catalog, pricing rules, and style guides from a Gradient Knowledge Base using RAG
2. **Researches** current trends via Gemini grounded search — so proposals reflect what's actually popular right now, not last year's styles
3. **Generates** 3 distinct proposal options (budget, mid-range, premium) with itemized pricing using Gradient Serverless Inference
4. **Creates** studio-quality visual mockups of each option using Gradient's fal-ai/flux/schnell image model
5. **Saves** the proposal for the business owner to review, approve, or add notes from their dashboard

The platform is multi-tenant — any creative business can sign up, upload their catalog (CSV, JSON, Markdown, whatever), and get a fully functional AI-powered storefront in seconds. We seeded 5 demo businesses spanning bakeries, photography studios, florists, print shops, and event entertainment to show the versatility.

## How we built it

The entire AI pipeline runs on **DigitalOcean Gradient AI Platform**:

- **Gradient Serverless Inference** powers both the LLM (`openai-gpt-oss-120b` via the OpenAI-compatible endpoint) for proposal generation and the image model (`fal-ai/flux/schnell` via async invoke) for visual mockups. No GPUs to manage, no infrastructure to scale — just API calls.
- **Gradient Knowledge Bases** store each business's catalog data with vector embeddings. When a customer request comes in, we retrieve the most relevant pricing and product info via the KB retrieval API, giving the LLM grounded context instead of hallucinated prices.
- **Gemini 2.5 Flash** with Google Search tool handles real-time trend research — before the LLM crafts proposals, we search for what styles, colors, and approaches are trending in that business's domain.

The frontend is Next.js 16 with the App Router, styled with Tailwind CSS 4. SQLite handles business and proposal storage. The whole pipeline — from customer message to three proposals with images — runs in a single API route that orchestrates retrieval, trend search, LLM generation, and image generation with parallel execution where possible.

## Challenges we ran into

**Getting the LLM to return consistent structured JSON** was the biggest challenge. The proposal format has nested pricing with upcharges, add-ons, and calculated totals — and the model needs to produce mathematically correct prices from the catalog data. We went through many iterations of the system prompt to get reliable, parseable output without wrapping it in markdown code fences.

**Balancing RAG context size** was tricky. Some businesses have massive catalogs, and stuffing everything into the prompt leads to worse results. The Knowledge Base retrieval API lets us pull just the relevant chunks, but tuning the `num_results` and `alpha` parameters to get the right balance of precision and recall took experimentation.

**Image generation latency** — generating 3 mockup images adds time to the response. We solved this by running all 3 image generation requests in parallel via the async invoke API, and the polling loop keeps things responsive.

## Accomplishments that we're proud of

- **True multi-tenancy from day one.** Any creative business can onboard in under a minute — upload a catalog file, and the platform auto-generates the storefront config (emoji, tagline, suggestion chips, color scheme) using the LLM, creates a Knowledge Base, and produces a working storefront.
- **The trend research layer.** This is what makes artisan.ai proposals feel genuinely useful rather than generic. A bakery proposal in March will suggest spring-inspired designs because the system actually searched for what's trending.
- **End-to-end on Gradient.** LLM inference, image generation, and knowledge retrieval all run on DigitalOcean Gradient AI Platform. We didn't have to set up any ML infrastructure — the serverless approach let us focus entirely on the product.
- **5 fully functional demo businesses** with realistic, detailed catalogs spanning completely different industries, all using the same pipeline.

## What we learned

- **RAG makes or breaks the pricing accuracy.** Without grounded catalog context, the LLM invents plausible-sounding but wrong prices. With the Knowledge Base providing real pricing data, the proposals are actually usable.
- **Async image generation is the right pattern.** The submit-then-poll approach with Gradient's async invoke API is cleaner than waiting for synchronous responses, especially when generating multiple images in parallel.
- **Creative businesses have surprisingly similar workflows.** A bakery, a florist, and a photographer all follow the same pattern: vague request → style research → concept options → pricing → approval. The generalized prompt architecture works across all of them with minimal per-business customization.
- **Gradient's OpenAI-compatible API** made it trivial to use the standard OpenAI SDK — no custom client needed, just point the base URL at `inference.do-ai.run`.

## What's next for artisan.ai

- **Conversation mode** — Let customers refine proposals through back-and-forth chat ("Can you make option 2 but in blue?" or "What if we added a second tier?")
- **Owner customization** — Let business owners tweak the AI's personality, set pricing guardrails, and define which add-ons to always suggest
- **Booking and payments** — Close the loop from proposal to deposit with integrated scheduling and Stripe checkout
- **Email/SMS notifications** — Alert owners when a new proposal comes in, and let customers get notified when the owner approves
- **Analytics dashboard** — Show owners conversion rates, popular request types, and revenue from AI-generated proposals
- **More Gradient AI features** — Explore agent routing for multi-step workflows and guardrails for content safety
