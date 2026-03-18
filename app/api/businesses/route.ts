import { NextRequest, NextResponse } from 'next/server';
import { createBusiness, listBusinesses } from '@/lib/db';
import { generateBusinessConfig } from '@/lib/gradient';
import { createKnowledgeBase } from '@/lib/kb';

export async function POST(req: NextRequest) {
  try {
    const { name, business_type, description, catalog_data } = await req.json();

    if (!name || !business_type) {
      return NextResponse.json({ error: 'Name and business type are required' }, { status: 400 });
    }

    // Generate config via LLM
    const config = await generateBusinessConfig(name, business_type, description || '');

    // Optionally create KB from catalog data
    let kbUuid: string | null = null;
    if (catalog_data && catalog_data.trim().length > 100) {
      kbUuid = await createKnowledgeBase(`${name} Catalog`, catalog_data);
    }

    const business = createBusiness(name, business_type, description || null, catalog_data || null, config, kbUuid);

    return NextResponse.json({ business });
  } catch (error) {
    console.error('Create business error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create business' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const businesses = listBusinesses();
    return NextResponse.json({ businesses });
  } catch (error) {
    console.error('List businesses error:', error);
    return NextResponse.json({ error: 'Failed to list businesses' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
