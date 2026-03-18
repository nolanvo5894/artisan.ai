import { NextRequest, NextResponse } from 'next/server';
import { getProposal, updateProposal } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string; id: string }> }) {
  try {
    const { id } = await params;
    const proposal = getProposal(id);
    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }
    return NextResponse.json({ proposal });
  } catch (error) {
    console.error('Get proposal error:', error);
    return NextResponse.json({ error: 'Failed to get proposal' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ slug: string; id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, owner_notes, selected_option } = body;

    const proposal = updateProposal(id, { status, owner_notes, selected_option });
    if (!proposal) {
      return NextResponse.json({ error: 'Proposal not found' }, { status: 404 });
    }
    return NextResponse.json({ proposal });
  } catch (error) {
    console.error('Update proposal error:', error);
    return NextResponse.json({ error: 'Failed to update proposal' }, { status: 500 });
  }
}
