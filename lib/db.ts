import Database from 'better-sqlite3';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const DB_PATH = path.join(process.cwd(), 'platform.db');

let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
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
  }
  return db;
}

// --- Business types ---

export interface BusinessConfig {
  emoji: string;
  tagline: string;
  primary_color: string;
  proposal_noun: string;
  suggestion_chips: string[];
  item_noun: string;
}

export interface Business {
  id: string;
  slug: string;
  name: string;
  business_type: string;
  description: string | null;
  catalog_data: string | null;
  kb_uuid: string | null;
  config: BusinessConfig;
  created_at: string;
}

// --- Proposal types ---

export interface ProposalOption {
  name: string;
  description: string;
  details: Record<string, string>;
  pricing: {
    base_price: number;
    upcharges: { item: string; price: number }[];
    subtotal: number;
    discount: number;
    total: number;
  };
  suggested_add_ons: { item: string; price: number }[];
  lead_time: string;
  image_url?: string | null;
}

export interface Proposal {
  id: string;
  business_id: string;
  customer_message: string;
  options: ProposalOption[];
  status: 'pending' | 'approved' | 'sent' | 'booked' | 'rejected';
  owner_notes: string | null;
  selected_option: number | null;
  created_at: string;
}

// --- Business functions ---

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function createBusiness(
  name: string,
  businessType: string,
  description: string | null,
  catalogData: string | null,
  config: BusinessConfig,
  kbUuid?: string | null
): Business {
  const d = getDb();
  const id = uuidv4();
  let slug = slugify(name);
  // Ensure unique slug
  const existing = d.prepare('SELECT id FROM businesses WHERE slug = ?').get(slug);
  if (existing) {
    slug = `${slug}-${id.slice(0, 6)}`;
  }
  const now = new Date().toISOString();
  d.prepare(
    'INSERT INTO businesses (id, slug, name, business_type, description, catalog_data, kb_uuid, config, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, slug, name, businessType, description, catalogData, kbUuid || null, JSON.stringify(config), now);
  return { id, slug, name, business_type: businessType, description, catalog_data: catalogData, kb_uuid: kbUuid || null, config, created_at: now };
}

export function getBusinessBySlug(slug: string): Business | null {
  const d = getDb();
  const row = d.prepare('SELECT * FROM businesses WHERE slug = ?').get(slug) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    ...row,
    config: JSON.parse(row.config as string),
  } as Business;
}

export function getBusinessById(id: string): Business | null {
  const d = getDb();
  const row = d.prepare('SELECT * FROM businesses WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    ...row,
    config: JSON.parse(row.config as string),
  } as Business;
}

export function listBusinesses(): Business[] {
  const d = getDb();
  const rows = d.prepare('SELECT * FROM businesses ORDER BY created_at DESC').all() as Record<string, unknown>[];
  return rows.map(row => ({
    ...row,
    config: JSON.parse(row.config as string),
  })) as Business[];
}

export function updateBusiness(
  id: string,
  updates: {
    name?: string;
    description?: string | null;
    catalog_data?: string | null;
    kb_uuid?: string | null;
    config?: BusinessConfig;
  }
): Business | null {
  const d = getDb();
  const sets: string[] = [];
  const values: unknown[] = [];
  if (updates.name !== undefined) { sets.push('name = ?'); values.push(updates.name); }
  if (updates.description !== undefined) { sets.push('description = ?'); values.push(updates.description); }
  if (updates.catalog_data !== undefined) { sets.push('catalog_data = ?'); values.push(updates.catalog_data); }
  if (updates.kb_uuid !== undefined) { sets.push('kb_uuid = ?'); values.push(updates.kb_uuid); }
  if (updates.config !== undefined) { sets.push('config = ?'); values.push(JSON.stringify(updates.config)); }
  if (sets.length === 0) return getBusinessById(id);
  values.push(id);
  d.prepare(`UPDATE businesses SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  return getBusinessById(id);
}

// --- Proposal functions ---

export function createProposal(businessId: string, customerMessage: string, options: ProposalOption[]): Proposal {
  const d = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  d.prepare(
    'INSERT INTO proposals (id, business_id, customer_message, options, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, businessId, customerMessage, JSON.stringify(options), 'pending', now);
  return { id, business_id: businessId, customer_message: customerMessage, options, status: 'pending', owner_notes: null, selected_option: null, created_at: now };
}

export function getProposal(id: string): Proposal | null {
  const d = getDb();
  const row = d.prepare('SELECT * FROM proposals WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    ...row,
    options: JSON.parse(row.options as string),
  } as Proposal;
}

export function listProposals(businessId: string): Proposal[] {
  const d = getDb();
  const rows = d.prepare('SELECT * FROM proposals WHERE business_id = ? ORDER BY created_at DESC').all(businessId) as Record<string, unknown>[];
  return rows.map(row => ({
    ...row,
    options: JSON.parse(row.options as string),
  })) as Proposal[];
}

export function updateProposal(id: string, updates: { status?: string; owner_notes?: string; selected_option?: number }): Proposal | null {
  const d = getDb();
  const sets: string[] = [];
  const values: unknown[] = [];
  if (updates.status !== undefined) { sets.push('status = ?'); values.push(updates.status); }
  if (updates.owner_notes !== undefined) { sets.push('owner_notes = ?'); values.push(updates.owner_notes); }
  if (updates.selected_option !== undefined) { sets.push('selected_option = ?'); values.push(updates.selected_option); }
  if (sets.length === 0) return getProposal(id);
  values.push(id);
  d.prepare(`UPDATE proposals SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  return getProposal(id);
}
