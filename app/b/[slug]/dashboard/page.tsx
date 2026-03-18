import { getBusinessBySlug } from '@/lib/db';
import { notFound } from 'next/navigation';
import BusinessDashboard from './BusinessDashboard';

export default async function DashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = getBusinessBySlug(slug);
  if (!business) notFound();

  return (
    <BusinessDashboard
      slug={slug}
      businessName={business.name}
      proposalNoun={business.config.proposal_noun}
    />
  );
}
