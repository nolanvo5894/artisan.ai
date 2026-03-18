import { NextRequest, NextResponse } from 'next/server';
import { getBusinessBySlug, listProposals } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const business = getBusinessBySlug(slug);
    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    const proposals = listProposals(business.id);
    return NextResponse.json({ proposals });
  } catch (error) {
    console.error('List proposals error:', error);
    return NextResponse.json({ error: 'Failed to list proposals' }, { status: 500 });
  }
}

export const dynamic = 'force-dynamic';
