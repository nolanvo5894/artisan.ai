import { NextRequest, NextResponse } from 'next/server';
import { getBusinessBySlug, createProposal } from '@/lib/db';
import { retrieveContext, generateProposals } from '@/lib/gradient';

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const business = getBusinessBySlug(slug);
    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    const { message } = await req.json();
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const context = await retrieveContext(message, business);
    const options = await generateProposals(message, context, business);
    const proposal = createProposal(business.id, message, options);

    return NextResponse.json({
      proposal_id: proposal.id,
      customer_message: message,
      options: proposal.options,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Something went wrong' },
      { status: 500 }
    );
  }
}
