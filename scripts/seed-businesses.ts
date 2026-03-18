/**
 * Seed diverse demo businesses.
 *
 * Usage:
 *   npx tsx scripts/seed-businesses.ts
 *
 * Creates 4 demo businesses with inline catalog data.
 * Safe to re-run — skips businesses that already exist.
 */

import path from 'path';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

const DB_PATH = path.join(process.cwd(), 'platform.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// Ensure tables exist
db.exec(`
  CREATE TABLE IF NOT EXISTS businesses (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    business_type TEXT NOT NULL,
    description TEXT,
    catalog_data TEXT,
    kb_uuid TEXT,
    config TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);
db.exec(`
  CREATE TABLE IF NOT EXISTS proposals (
    id TEXT PRIMARY KEY,
    business_id TEXT NOT NULL,
    customer_message TEXT NOT NULL,
    options TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    owner_notes TEXT,
    selected_option INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// ---------- Business seed definitions ----------

interface BusinessSeed {
  slug: string;
  name: string;
  business_type: string;
  description: string;
  config: {
    emoji: string;
    tagline: string;
    primary_color: string;
    proposal_noun: string;
    suggestion_chips: string[];
    item_noun: string;
  };
  catalog_data: string;
}

const businesses: BusinessSeed[] = [
  // ─── 1. Lens & Light Studio ───────────────────────────────
  {
    slug: 'lens-and-light-studio',
    name: 'Lens & Light Studio',
    business_type: 'Photography',
    description: 'A boutique photography studio offering portrait, wedding, headshot, event, and brand photography with multiple editing styles and premium add-ons.',
    config: {
      emoji: '📸',
      tagline: 'Describe the shoot you have in mind',
      primary_color: 'indigo',
      proposal_noun: 'photography package',
      suggestion_chips: [
        "I need professional headshots for my LinkedIn and company website, 3 people",
        "Looking for a wedding photographer — outdoor ceremony, 120 guests, 8 hours coverage",
        "Family portrait session with 2 kids and a dog, fall colors vibe",
        "Product photos for my Etsy candle shop, about 15 items",
      ],
      item_noun: 'session',
    },
    catalog_data: `--- session-packages.json ---
{
  "packages": [
    {
      "name": "Portrait Session",
      "variants": [
        { "tier": "Mini", "duration_min": 30, "edited_photos": 10, "price": 195 },
        { "tier": "Standard", "duration_min": 60, "edited_photos": 25, "price": 295 },
        { "tier": "Extended", "duration_min": 90, "edited_photos": 40, "price": 450 }
      ],
      "includes": ["Online gallery", "Print release", "Outfit change guidance"]
    },
    {
      "name": "Headshot Session",
      "variants": [
        { "tier": "Individual", "looks": 1, "edited_photos": 3, "price": 150 },
        { "tier": "Professional", "looks": 3, "edited_photos": 8, "price": 275 },
        { "tier": "Executive", "looks": 5, "edited_photos": 15, "price": 395 }
      ],
      "includes": ["Studio backdrop options", "Basic retouching", "LinkedIn crop"]
    },
    {
      "name": "Wedding Photography",
      "variants": [
        { "tier": "Essentials", "hours": 4, "edited_photos": 200, "price": 1800 },
        { "tier": "Classic", "hours": 6, "edited_photos": 400, "second_shooter": false, "price": 2600 },
        { "tier": "Premium", "hours": 8, "edited_photos": 600, "second_shooter": true, "price": 3200 },
        { "tier": "Luxe", "hours": 10, "edited_photos": 800, "second_shooter": true, "engagement_session": true, "price": 3800 }
      ],
      "includes": ["Engagement consult", "Timeline planning", "Online gallery (1 year)"]
    },
    {
      "name": "Event Coverage",
      "pricing": "per_hour",
      "rate_per_hour": 350,
      "minimum_hours": 2,
      "edited_photos_per_hour": 50,
      "includes": ["Next-day preview gallery", "Full gallery within 10 business days"]
    },
    {
      "name": "Brand & Product",
      "variants": [
        { "tier": "Starter", "items_or_scenes": 5, "edited_photos": 10, "price": 250 },
        { "tier": "Growth", "items_or_scenes": 15, "edited_photos": 30, "price": 500 },
        { "tier": "Full Catalog", "items_or_scenes": 30, "edited_photos": 60, "price": 800 }
      ],
      "includes": ["White seamless or styled flat-lay", "Web-optimized exports"]
    }
  ]
}

--- editing-styles.md ---
# Editing Styles

All packages include professional editing in one of these styles:

- **Natural & Clean** — True-to-life colors, even skin tones, bright and airy. Default style, no upcharge.
- **Moody & Cinematic** — Rich shadows, warm tones, film-inspired contrast. +$25 per session.
- **Film Emulation** — Kodak Portra or Fuji 400H look, grain overlay. +$35 per session.
- **Black & White** — Classic monochrome with fine-art toning. No upcharge.
- **HDR / Vibrant** — Punchy colors, ideal for real estate or product. +$20 per session.

Mix-and-match: up to 2 styles per session at no extra charge (beyond any individual upcharges).

--- pricing-rules.md ---
# Pricing Rules

## Rush Fees
- Standard turnaround: 10–14 business days (wedding 4–6 weeks)
- Rush (≤5 business days): +30% of package price
- Same-week delivery: +50% of package price (subject to availability)

## Travel
- Within 15 miles of studio: included
- Beyond 15 miles: $0.65 per mile (round trip)
- Overnight travel: $200/night flat fee

## Overtime
- Sessions extending beyond booked time: $100 per additional 30 minutes
- Weddings extending beyond booked time: $150 per additional hour

## Retouching Tiers
- Basic (included): Exposure, color correction, light skin smoothing
- Advanced: Blemish removal, teeth whitening, stray hairs — $15 per photo
- Composite / Heavy: Background swap, body adjustments — $35 per photo

## Discounts
- Returning clients: 10% off any package
- Referral: $50 credit for both parties
- Bundle (book 2+ sessions same day): 15% off total

--- add-ons.md ---
# Add-Ons

| Item | Price |
|------|-------|
| Extra retouched photos (per photo) | $15 |
| 5×7 Fine Art Print | $25 |
| 8×10 Fine Art Print | $45 |
| 11×14 Fine Art Print | $75 |
| 16×20 Fine Art Print | $120 |
| 24×36 Canvas Wrap | $195 |
| Lay-Flat Photo Album (20 pages) | $350 |
| Premium Leather Album (30 pages) | $650 |
| Digital slideshow with music | $95 |
| Second shooter (per hour) | $125 |
| Drone aerial coverage (per hour) | $200 |

--- location-guide.md ---
# Location Guide

## Studio
- 800 sq ft natural-light studio with 12-ft ceilings
- Backdrops: white seamless, gray, black, hand-painted muslin
- Props: stools, apple boxes, newborn setups
- Best for: headshots, newborns, product, branding

## On-Location
- Parks, urban settings, client homes, venues
- Golden hour sessions available sunrise or sunset
- Permit fees (if any) are the client's responsibility

## Seasonal Tips
- **Spring** (Mar–May): Cherry blossoms, wildflower fields
- **Summer** (Jun–Aug): Beach, golden wheat fields — book golden hour, midday is harsh
- **Fall** (Sep–Nov): Peak foliage, warm tones — most popular, book early
- **Winter** (Dec–Feb): Moody bare trees, snow — dress warm, shorter daylight`,
  },

  // ─── 2. Bloom & Vine Florals ──────────────────────────────
  {
    slug: 'bloom-and-vine-florals',
    name: 'Bloom & Vine Florals',
    business_type: 'Florist',
    description: 'A creative floral studio crafting arrangements for weddings, events, sympathy, and everyday moments with seasonal blooms and artful design.',
    config: {
      emoji: '💐',
      tagline: 'Tell us about the flowers you need',
      primary_color: 'green',
      proposal_noun: 'floral arrangement',
      suggestion_chips: [
        "Bridal bouquet and 4 bridesmaid bouquets, blush and cream tones, garden style",
        "Sympathy arrangement for a memorial service, elegant white with greenery, under $150",
        "Table centerpieces for a 20-table corporate gala, modern minimalist style",
        "Surprise birthday flowers for my mom who loves peonies and dahlias",
      ],
      item_noun: 'arrangement',
    },
    catalog_data: `--- arrangements-catalog.json ---
{
  "arrangements": [
    {
      "category": "Bridal",
      "items": [
        { "name": "Petite Bridal Bouquet", "stem_count": "20-25", "price": 150 },
        { "name": "Classic Bridal Bouquet", "stem_count": "30-40", "price": 250 },
        { "name": "Lush Bridal Bouquet", "stem_count": "50-65", "price": 350 },
        { "name": "Grand Bridal Bouquet", "stem_count": "70+", "price": 450 }
      ]
    },
    {
      "category": "Bridesmaid",
      "items": [
        { "name": "Simple Bridesmaid", "stem_count": "12-15", "price": 65 },
        { "name": "Standard Bridesmaid", "stem_count": "18-22", "price": 85 },
        { "name": "Lush Bridesmaid", "stem_count": "25-30", "price": 120 }
      ]
    },
    {
      "category": "Centerpiece",
      "items": [
        { "name": "Bud Vase Trio", "description": "3 small vases with 2-3 stems each", "price": 45 },
        { "name": "Low & Lush", "description": "8-inch compote, 20-25 stems", "price": 95 },
        { "name": "Elevated Arrangement", "description": "Tall pedestal, 30-40 stems", "price": 150 },
        { "name": "Grand Statement", "description": "Large urn or oversized vessel", "price": 200 }
      ]
    },
    {
      "category": "Ceremony Arch & Installation",
      "items": [
        { "name": "Corner Cluster (one side)", "price": 350 },
        { "name": "Asymmetric Arch", "price": 550 },
        { "name": "Full Arch", "price": 750 },
        { "name": "Luxe Arch with Hanging Elements", "price": 950 }
      ]
    },
    {
      "category": "Sympathy",
      "items": [
        { "name": "Sympathy Bouquet", "price": 75 },
        { "name": "Standing Spray (half)", "price": 125 },
        { "name": "Standing Spray (full)", "price": 200 },
        { "name": "Casket Spray", "price": 185 }
      ]
    },
    {
      "category": "Everyday",
      "items": [
        { "name": "Seasonal Posy", "description": "Compact hand-tied bunch", "price": 35 },
        { "name": "Market Bouquet", "description": "Wrapped in kraft paper", "price": 55 },
        { "name": "Designer's Choice Vase", "description": "Arranged in glass vase", "price": 75 },
        { "name": "Luxe Arrangement", "description": "Premium blooms in ceramic vessel", "price": 85 }
      ]
    }
  ]
}

--- flower-varieties.md ---
# Flower Varieties & Pricing

## Premium Stems (surcharge per stem)
| Flower | Surcharge | Season |
|--------|-----------|--------|
| Peonies | +$15 | Apr–Jun |
| Garden Roses | +$8 | May–Oct |
| Ranunculus | +$6 | Jan–May |
| Anemones | +$7 | Nov–Apr |
| Sweet Peas | +$5 | Mar–Jun |
| Orchids (Phalaenopsis) | +$12 | Year-round |
| Protea | +$10 | Year-round (imported) |

## Standard Stems (included in arrangement price)
Roses (standard), carnations, chrysanthemums, alstroemeria, stock, snapdragons, lisianthus, baby's breath, eucalyptus, ruscus, ferns.

## Seasonal Availability
- **Spring**: Peonies, ranunculus, sweet peas, tulips, lilac
- **Summer**: Dahlias, sunflowers, zinnias, garden roses
- **Fall**: Chrysanthemums, marigolds, celosia, dried elements
- **Winter**: Amaryllis, anemones, hellebores, evergreens, berries

Out-of-season stems can be sourced but add 30–50% to the per-stem cost.

--- pricing-rules.md ---
# Pricing Rules

## Delivery
| Zone | Distance | Fee |
|------|----------|-----|
| Local | 0–10 miles | $15 |
| Extended | 11–25 miles | $35 |
| Remote | 26–40 miles | $55 |
| Premium | 40+ miles | $75+ (quote required) |

## Setup Fees
- Venue setup & styling: $75 per hour (1 hour minimum for weddings/events)
- Breakdown & pickup of rental vessels: $50

## Rush Orders
- Same-day (if available): +40%
- Next-day: +25%
- 2–3 day: +10%
- Standard lead time: 5–7 days; weddings: 3–4 weeks

## Holiday Surcharges
- Valentine's Day (Feb 7–14): +35%
- Mother's Day week: +30%
- Christmas/Hanukkah week: +20%

## Discounts
- Wedding packages (book 5+ items): 10% off total
- Subscription (weekly delivery): 15% off per arrangement
- Nonprofit / sympathy repeat: 10% off

--- add-ons.md ---
# Add-Ons

| Item | Price |
|------|-------|
| Upgrade vase (clear cylinder to ceramic) | $20 |
| Satin or velvet ribbon wrap | $8 |
| Boutonniere | $18 |
| Corsage (wrist or pin-on) | $28 |
| Flower crown | $65 |
| Petal scatter (per aisle or table) | $35 |
| Candle garland (per 6 ft) | $45 |
| Greenery garland (per 6 ft) | $55 |
| Preserved / dried accent bundle | $30 |
| Handwritten card | $5 |

--- style-guide.md ---
# Design Styles

## Romantic Garden
Soft, full, and lush. Overflowing with peonies, garden roses, ranunculus. Trailing ribbons and greenery. Palette: blush, cream, dusty rose, sage.

## Modern Minimalist
Clean lines, limited palette, negative space. Architectural stems like calla lilies, anthuriums. Monochromatic whites or single bold color. Sleek vessels.

## Wildflower / Boho
Loose, unstructured, "just-picked" feel. Textured grasses, dried elements, asymmetry. Palette: mustard, terracotta, burgundy, ivory. Raffia or twine wraps.

## Classic Formal
Symmetrical, polished, traditional. Roses, hydrangea, stephanotis. Rounded shapes. Palette: white, red, deep jewel tones. Satin ribbon finishes.

## Tropical
Bold, colorful, exotic. Bird of paradise, orchids, monstera, heliconia. High contrast. Best for summer events, destination vibes.`,
  },

  // ─── 3. Pixel & Thread Prints ─────────────────────────────
  {
    slug: 'pixel-and-thread-prints',
    name: 'Pixel & Thread Prints',
    business_type: 'Print Shop',
    description: 'A custom print shop specializing in apparel, stickers, banners, and promotional products with multiple print methods and quantity-tiered pricing.',
    config: {
      emoji: '🎨',
      tagline: 'Describe what you want printed',
      primary_color: 'orange',
      proposal_noun: 'print order',
      suggestion_chips: [
        "50 custom t-shirts for our startup launch party, 2-color front print, need them in 10 days",
        "500 die-cut logo stickers, 3 inch, for product packaging",
        "Embroidered hoodies for our team of 12, left chest logo and back text",
        "Large vinyl banner for our farmers market booth, 3ft by 8ft",
      ],
      item_noun: 'print order',
    },
    catalog_data: `--- products-catalog.json ---
{
  "products": [
    {
      "name": "T-Shirts",
      "blank_options": [
        { "tier": "Basic (Gildan 5000)", "cost_per_unit": 3.50, "colors_available": 30 },
        { "tier": "Premium (Bella+Canvas 3001)", "cost_per_unit": 5.50, "colors_available": 50 },
        { "tier": "Tri-Blend (Next Level 6010)", "cost_per_unit": 7.00, "colors_available": 20 }
      ],
      "print_price_per_unit": [
        { "quantity": "1-11", "screen": null, "dtg": 12.00, "vinyl": 10.00 },
        { "quantity": "12-24", "screen": 8.50, "dtg": 10.00, "vinyl": 8.50 },
        { "quantity": "25-49", "screen": 6.50, "dtg": 8.50, "vinyl": 7.00 },
        { "quantity": "50-99", "screen": 5.50, "dtg": 7.50, "vinyl": 6.00 },
        { "quantity": "100-249", "screen": 4.50, "dtg": 6.50, "vinyl": 5.50 },
        { "quantity": "250+", "screen": 3.75, "dtg": 5.50, "vinyl": 5.00 }
      ]
    },
    {
      "name": "Hoodies",
      "blank_options": [
        { "tier": "Standard (Gildan 18500)", "cost_per_unit": 12.00 },
        { "tier": "Premium (Independent Trading IND4000)", "cost_per_unit": 18.00 },
        { "tier": "Heavyweight (Champion S700)", "cost_per_unit": 22.00 }
      ],
      "print_price_per_unit": [
        { "quantity": "1-11", "screen": null, "dtg": 18.00, "embroidery": 28.00 },
        { "quantity": "12-24", "screen": 14.00, "dtg": 16.00, "embroidery": 22.00 },
        { "quantity": "25-49", "screen": 11.00, "dtg": 14.00, "embroidery": 18.00 },
        { "quantity": "50+", "screen": 9.00, "dtg": 12.00, "embroidery": 15.00 }
      ]
    },
    {
      "name": "Stickers",
      "materials": ["Glossy Vinyl", "Matte Vinyl", "Holographic", "Clear"],
      "price_per_unit": [
        { "quantity": "50-99", "size_2in": 0.75, "size_3in": 1.00, "size_4in": 1.50 },
        { "quantity": "100-249", "size_2in": 0.50, "size_3in": 0.75, "size_4in": 1.10 },
        { "quantity": "250-499", "size_2in": 0.35, "size_3in": 0.55, "size_4in": 0.80 },
        { "quantity": "500-999", "size_2in": 0.25, "size_3in": 0.40, "size_4in": 0.60 },
        { "quantity": "1000+", "size_2in": 0.18, "size_3in": 0.30, "size_4in": 0.45 }
      ],
      "cuts": ["Die-cut", "Kiss-cut", "Rectangle", "Circle"]
    },
    {
      "name": "Banners",
      "materials": ["13oz Vinyl", "Mesh (wind-through)", "Fabric (wrinkle-free)"],
      "pricing": [
        { "size": "2ft x 4ft", "price": 45 },
        { "size": "2ft x 6ft", "price": 55 },
        { "size": "3ft x 6ft", "price": 75 },
        { "size": "3ft x 8ft", "price": 90 },
        { "size": "4ft x 8ft", "price": 120 }
      ],
      "finishing": ["Grommets (included)", "Pole pockets (+$10)", "Hemmed edges (included)"]
    },
    {
      "name": "Mugs",
      "types": ["11oz Ceramic", "15oz Ceramic", "Travel Tumbler"],
      "price_per_unit": [
        { "quantity": "1-11", "11oz": 14.00, "15oz": 16.00, "tumbler": 22.00 },
        { "quantity": "12-24", "11oz": 11.00, "15oz": 13.00, "tumbler": 18.00 },
        { "quantity": "25-49", "11oz": 9.50, "15oz": 11.00, "tumbler": 15.00 },
        { "quantity": "50+", "11oz": 8.00, "15oz": 9.50, "tumbler": 12.00 }
      ],
      "print_method": "Sublimation (full wrap)"
    }
  ]
}

--- print-methods.md ---
# Print Methods

## Screen Printing
- Best for: Large orders (12+), simple designs (1–4 colors)
- Durability: Excellent — lasts 50+ washes
- Setup fee: $35 per color per location
- Max colors: 6
- Min order: 12 units

## Direct-to-Garment (DTG)
- Best for: Small orders, full-color / photographic designs
- Durability: Good — 30+ washes with proper care
- Setup fee: $0
- No color limit — full CMYK
- Min order: 1 unit

## Vinyl / Heat Transfer (HTV)
- Best for: Names, numbers, simple graphics
- Durability: Very good — 40+ washes
- Setup fee: $0
- Max colors: 3 (layered)
- Min order: 1 unit

## Sublimation
- Best for: All-over prints, mugs, polyester items
- Durability: Permanent — won't crack or fade
- Setup fee: $0
- Requires white or light polyester base
- Full color, photo quality

## Embroidery
- Best for: Polos, hats, hoodies — professional/corporate look
- Durability: Exceptional
- Setup fee: $50 (digitizing)
- Stitch count pricing: up to 8,000 stitches included, $0.01 per extra stitch
- Min order: 1 unit

--- pricing-rules.md ---
# Pricing Rules

## Setup Fees
- Screen print: $35 per color per print location (front, back, sleeve each count)
- Embroidery digitizing: $50 one-time (file kept on record for reorders)
- DTG, vinyl, sublimation: no setup fee

## Quantity Discounts (applied automatically)
- 12–24 units: base tier
- 25–49 units: ~15% savings
- 50–99 units: ~25% savings
- 100–249 units: ~35% savings
- 250+ units: best pricing, ~45% savings

## Rush Fees
- Standard turnaround: 7–10 business days
- Rush (3–5 business days): +40%
- Emergency (1–2 business days): +75%, subject to availability

## Shipping
| Method | Rate |
|--------|------|
| Ground (5–7 days) | $8.95 flat or free over $150 |
| Expedited (2–3 days) | $18.95 |
| Overnight | $34.95 |
| Local pickup | Free |

## Reorders
- Same design, same specs: no setup fee, 5% loyalty discount
- Design changes: new setup fee applies

--- add-ons.md ---
# Add-Ons

| Item | Price |
|------|-------|
| Custom packaging (tissue + sticker) | $1.50/unit |
| Individual polybag | $0.50/unit |
| Hang tag (printed, attached) | $0.75/unit |
| Folding & retail packaging | $2.00/unit |
| Design service (hourly) | $50/hr |
| Simple logo cleanup | $75 flat |
| Custom illustration | $150 flat |
| Additional print location (per location) | Same method pricing applies |
| Inside-label printing (DTG only) | $2.00/unit |

--- materials-guide.md ---
# Materials Guide

## Shirt Blanks
- **Basic (Gildan 5000)**: 100% cotton, 5.3oz, boxy fit. Budget-friendly. Best for events, giveaways.
- **Premium (Bella+Canvas 3001)**: 100% combed cotton, 4.2oz, retail fit. Soft hand feel. Best for retail, brand merch.
- **Tri-Blend (Next Level 6010)**: 50/25/25 poly/cotton/rayon, 4.3oz, ultra-soft. Best for premium retail.

## Hoodie Blanks
- **Standard (Gildan 18500)**: 50/50 cotton-poly, 8oz fleece. Reliable, budget pick.
- **Premium (Independent IND4000)**: 80/20 cotton-poly, 10oz. Midweight, modern fit.
- **Heavyweight (Champion S700)**: 82/18 cotton-poly, 12oz. Thick, structured, streetwear feel.

## Sticker Materials
- **Glossy Vinyl**: Vibrant colors, water-resistant. Most popular.
- **Matte Vinyl**: No glare, fingerprint-resistant. Premium feel.
- **Holographic**: Rainbow shift effect. Eye-catching.
- **Clear**: Transparent background — design floats on surface.

## Banner Materials
- **13oz Vinyl**: Standard indoor/outdoor. Durable, vibrant.
- **Mesh**: Wind-through for outdoor use. Slightly muted colors.
- **Fabric**: Wrinkle-free, premium indoor. Dye-sub printed.`,
  },

  // ─── 4. Golden Hour Events ────────────────────────────────
  {
    slug: 'golden-hour-events',
    name: 'Golden Hour Events',
    business_type: 'Event Entertainment',
    description: 'A full-service event entertainment company providing DJ services, live musicians, photo booths, lighting, and dance floor experiences for weddings, corporate events, and private parties.',
    config: {
      emoji: '🎵',
      tagline: 'Tell us about your event',
      primary_color: 'purple',
      proposal_noun: 'entertainment package',
      suggestion_chips: [
        "Wedding reception DJ for 150 guests, 5 hours, mix of Top 40 and Latin music",
        "Corporate holiday party with photo booth and uplighting, 200 people, 4 hours",
        "Live acoustic musician for an intimate outdoor ceremony and cocktail hour",
        "Sweet 16 party — DJ, fog machine, dance lights, photo booth, 3 hours",
      ],
      item_noun: 'package',
    },
    catalog_data: `--- packages-catalog.json ---
{
  "packages": [
    {
      "name": "Essential DJ",
      "description": "Core DJ service for smaller events",
      "variants": [
        { "hours": 3, "price": 450 },
        { "hours": 4, "price": 575 },
        { "hours": 5, "price": 700 },
        { "hours": 6, "price": 825 }
      ],
      "includes": [
        "Professional DJ",
        "Standard sound system (up to 150 guests)",
        "Wireless microphone for announcements",
        "Basic dance floor lighting",
        "Pre-event planning consultation",
        "Custom playlist collaboration"
      ]
    },
    {
      "name": "Premium DJ",
      "description": "Full-service DJ experience with enhanced production",
      "variants": [
        { "hours": 4, "price": 800 },
        { "hours": 5, "price": 950 },
        { "hours": 6, "price": 1100 },
        { "hours": 8, "price": 1400 }
      ],
      "includes": [
        "Experienced DJ + MC",
        "Premium sound system (up to 300 guests)",
        "2 wireless microphones",
        "Intelligent dance floor lighting",
        "Uplighting (12 fixtures, single color)",
        "Custom monogram projection",
        "Ceremony sound (if same venue)",
        "Detailed timeline coordination",
        "Backup equipment on-site"
      ]
    },
    {
      "name": "Live Musician",
      "options": [
        { "type": "Solo Acoustic (guitar/vocals)", "per_hour": 300, "min_hours": 1 },
        { "type": "Duo (vocals + instrument)", "per_hour": 500, "min_hours": 1 },
        { "type": "Jazz Trio", "per_hour": 750, "min_hours": 2 },
        { "type": "String Quartet", "per_hour": 900, "min_hours": 1 },
        { "type": "Full Band (4–6 piece)", "per_hour": 1500, "min_hours": 2 }
      ],
      "includes": ["Own sound equipment", "Song request list", "Professional attire"]
    },
    {
      "name": "Photo Booth",
      "variants": [
        { "tier": "Classic (enclosed)", "hours": 3, "price": 350, "prints": "Unlimited 2x6 strips" },
        { "tier": "Open Air (backdrop)", "hours": 3, "price": 450, "prints": "Unlimited 4x6 prints" },
        { "tier": "Mirror Booth (full-length)", "hours": 3, "price": 550, "prints": "Unlimited 4x6 prints" },
        { "tier": "360° Video Booth", "hours": 3, "price": 650, "prints": "Unlimited video clips + sharing" }
      ],
      "includes": ["Props box", "Custom print template", "Online gallery", "Attendant"],
      "extra_hours": 100
    }
  ]
}

--- music-options.md ---
# Music Options

## Genre Specialties
Our DJs are experienced across all genres:
- Top 40 / Pop
- R&B / Hip-Hop
- Latin (Reggaeton, Salsa, Bachata, Cumbia)
- EDM / House / Dance
- Classic Rock / 80s / 90s
- Country
- Jazz / Motown / Swing
- Bollywood / Bhangra
- K-Pop

## Custom Playlists
- Must-play list: up to 30 songs guaranteed
- Do-not-play list: unlimited
- Genre time blocks (e.g., dinner = jazz, dancing = Top 40)
- We collaborate via shared Spotify playlist 2 weeks before event

## Ceremony Music
- Processional, recessional, and interlude tracks
- Live mic for officiant and vows
- Separate speaker placement for ceremony site
- Included with Premium DJ if same venue; $150 add-on for Essential

## Sound Check
- Arrive 60–90 minutes before event start
- Full sound check and mic test
- Coordinate with venue AV if applicable

--- pricing-rules.md ---
# Pricing Rules

## Overtime
- Essential DJ: $150 per additional hour
- Premium DJ: $200 per additional hour
- Live Musicians: quoted hourly rate applies
- Photo Booth: $100 per additional hour

## Travel
- Within 25 miles: included
- Beyond 25 miles: $1.00 per mile (round trip)
- Events 100+ miles: travel fee + $150 lodging per crew member

## Holiday & Peak Surcharges
- New Year's Eve: +50%
- December weekends: +20%
- Saturday in Jun–Oct (wedding season): +10%
- Sunday–Thursday: no surcharge

## Deposit & Cancellation
- Booking deposit: 50% of total (non-refundable)
- Balance due: 14 days before event
- Cancellation 60+ days out: deposit forfeited, no balance charged
- Cancellation 30–59 days out: 75% of total charged
- Cancellation <30 days: 100% charged

## Discounts
- Book 2+ services (e.g., DJ + Photo Booth): 10% off total
- Weekday events (Mon–Thu): 15% off
- Returning client: 10% off
- Referral bonus: $100 credit for both parties

--- add-ons.md ---
# Add-Ons

| Item | Price |
|------|-------|
| Uplighting (per fixture, up to 20) | $25 |
| Custom monogram / gobo projection | $150 |
| Dancing on a Cloud (low fog for first dance) | $250 |
| Fog / haze machine | $75 |
| Cold spark fountains (pair) | $200 |
| Extra wireless microphone | $50 |
| Ceremony sound (separate setup) | $150 |
| LED dance floor rental (12x12 ft) | $300 |
| LED dance floor rental (16x16 ft) | $450 |
| Karaoke add-on (screen + catalog) | $150 |
| Lawn games + speaker (cocktail hour) | $100 |

--- equipment-specs.md ---
# Equipment Specs

## Sound Systems
| Tier | Coverage | Speakers | Subwoofer | Best For |
|------|----------|----------|-----------|----------|
| Standard | Up to 150 guests | 2x 12" tops | 1x 15" sub | Small–medium events |
| Premium | Up to 300 guests | 2x 15" tops | 2x 18" subs | Large receptions, galas |
| Festival | 300+ guests | 4x 15" tops | 4x 18" subs | Outdoor festivals, concerts |

## Lighting Packages
- **Basic**: 2 moving heads + 4 wash lights — included with all DJ packages
- **Enhanced**: 4 moving heads + 8 wash lights + haze — +$200
- **Concert**: 8 moving heads + 12 wash lights + haze + strobes — +$500

## Photo Booth Types
- **Classic Enclosed**: 4x4ft booth, privacy curtain, DSLR camera, dye-sub printer
- **Open Air**: 8ft backdrop (customizable), DSLR, ring light, dye-sub printer
- **Mirror Booth**: Full-length touchscreen mirror, animations, DSLR, dye-sub printer
- **360° Platform**: Rotating arm camera, slow-mo video, instant sharing via QR

All booths include: instant prints, digital copies, online gallery, prop box, and a dedicated attendant.`,
  },
];

// ---------- Seed loop ----------

const now = new Date().toISOString();
let seeded = 0;
let skipped = 0;

for (const biz of businesses) {
  const existing = db.prepare('SELECT id FROM businesses WHERE slug = ?').get(biz.slug);
  if (existing) {
    console.log(`⏭  ${biz.name} already exists, skipping.`);
    skipped++;
    continue;
  }

  const id = uuidv4();
  db.prepare(
    'INSERT INTO businesses (id, slug, name, business_type, description, catalog_data, kb_uuid, config, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    biz.slug,
    biz.name,
    biz.business_type,
    biz.description,
    biz.catalog_data,
    null, // kb_uuid — demo mode, uses catalog_data fallback
    JSON.stringify(biz.config),
    now
  );

  console.log(`✅ Seeded ${biz.name}`);
  console.log(`   ID: ${id}`);
  console.log(`   Slug: ${biz.slug}`);
  console.log(`   Visit: http://localhost:3000/b/${biz.slug}`);
  seeded++;
}

console.log(`\nDone! Seeded: ${seeded}, Skipped: ${skipped}`);
