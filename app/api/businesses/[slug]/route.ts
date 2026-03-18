import { NextRequest, NextResponse } from 'next/server';
import { getBusinessBySlug, updateBusiness, type BusinessConfig } from '@/lib/db';
import { updateKnowledgeBase, createKnowledgeBase } from '@/lib/kb';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const business = getBusinessBySlug(slug);
    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }
    return NextResponse.json({ business });
  } catch (error) {
    console.error('Get business error:', error);
    return NextResponse.json({ error: 'Failed to get business' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const business = getBusinessBySlug(slug);
    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    const body = await req.json();
    const updates: Parameters<typeof updateBusiness>[1] = {};

    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;

    // Merge config if provided
    if (body.config) {
      updates.config = { ...business.config, ...body.config } as BusinessConfig;
    }

    // Handle catalog data + KB update
    if (body.catalog_data !== undefined) {
      updates.catalog_data = body.catalog_data;

      if (business.kb_uuid) {
        // Update existing KB
        console.log('Updating existing KB:', business.kb_uuid);
        await updateKnowledgeBase(business.kb_uuid, body.catalog_data);
      } else if (body.catalog_data && body.catalog_data.length > 100) {
        // Create new KB if catalog data is substantial
        console.log('Creating new KB for business:', business.name);
        const kbUuid = await createKnowledgeBase(business.name, body.catalog_data);
        if (kbUuid) {
          updates.kb_uuid = kbUuid;
        }
      }
    }

    const updated = updateBusiness(business.id, updates);
    return NextResponse.json({ business: updated });
  } catch (error) {
    console.error('Update business error:', error);
    return NextResponse.json({ error: 'Failed to update business' }, { status: 500 });
  }
}
