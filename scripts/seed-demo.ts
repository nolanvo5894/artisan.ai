/**
 * Seed the demo bakery business.
 *
 * Usage:
 *   npx tsx scripts/seed-demo.ts
 *
 * Creates "Sweet Gradient Bakery" as the first business with
 * all local data files as catalog_data and the existing KB_UUID from env.
 */

import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

const DB_PATH = path.join(process.cwd(), 'platform.db');
const dataDir = path.join(process.cwd(), 'data');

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

// Check if bakery already exists
const existing = db.prepare('SELECT id FROM businesses WHERE slug = ?').get('sweet-gradient-bakery');
if (existing) {
  console.log('Sweet Gradient Bakery already exists, skipping seed.');
  process.exit(0);
}

// Load all data files as catalog_data
const files = ['menu-catalog.json', 'flavors.md', 'design-trends.md', 'pricing-rules.md', 'add-ons.md'];
const catalogData = files
  .map(f => {
    const filePath = path.join(dataDir, f);
    if (fs.existsSync(filePath)) {
      return `--- ${f} ---\n${fs.readFileSync(filePath, 'utf-8')}`;
    }
    return '';
  })
  .filter(Boolean)
  .join('\n\n');

const config = {
  emoji: '🎂',
  tagline: 'Describe your dream cake',
  primary_color: 'pink',
  proposal_noun: 'cake design',
  suggestion_chips: [
    "Something elegant and modern for my friend's 30th birthday, she loves matcha",
    "A fun colorful cake for my 5-year-old's dinosaur party, 20 kids",
    "We need a minimalist wedding cake for 80 guests, budget around $400",
    "Corporate event for 50 people, professional but not boring",
  ],
  item_noun: 'cake',
};

const id = uuidv4();
const kbUuid = process.env.KB_UUID || null;
const now = new Date().toISOString();

db.prepare(
  'INSERT INTO businesses (id, slug, name, business_type, description, catalog_data, kb_uuid, config, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(
  id,
  'sweet-gradient-bakery',
  'Sweet Gradient Bakery',
  'Bakery',
  'A premium bakery specializing in custom cakes, cupcakes, and desserts with modern design trends and creative flavor pairings.',
  catalogData,
  kbUuid,
  JSON.stringify(config),
  now
);

console.log('Seeded Sweet Gradient Bakery!');
console.log(`  ID: ${id}`);
console.log(`  Slug: sweet-gradient-bakery`);
console.log(`  KB UUID: ${kbUuid || '(none — will use catalog_data fallback)'}`);
console.log(`\nVisit: http://localhost:3000/b/sweet-gradient-bakery`);
