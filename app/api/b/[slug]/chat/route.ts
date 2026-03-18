import { NextRequest, NextResponse } from 'next/server';
import { getBusinessBySlug, createProposal } from '@/lib/db';
import { retrieveContext, generateProposals } from '@/lib/gradient';
import { searchTrends } from '@/lib/gemini';
import { generateProposalImages } from '@/lib/image';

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

    // Step 1: Retrieve catalog context + search trends (parallel)
    const [context, trends] = await Promise.all([
      retrieveContext(message, business),
      searchTrends(message, business.business_type),
    ]);

    // Step 2: Combine context with trends
    const fullContext = trends
      ? `${context}\n\n--- Current Industry Trends ---\n${trends}`
      : context;

    // Step 3: Generate proposals
    const options = await generateProposals(message, fullContext, business);

    // Step 4: Generate images for all 3 proposals (parallel)
    const imageUrls = await generateProposalImages(options, business);

    // Step 5: Attach images to options
    const optionsWithImages = options.map((opt, i) => ({
      ...opt,
      image_url: imageUrls[i] || null,
    }));

    // Step 6: Save and return
    const proposal = createProposal(business.id, message, optionsWithImages);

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
