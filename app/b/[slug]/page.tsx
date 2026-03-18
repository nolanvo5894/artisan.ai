import { getBusinessBySlug } from '@/lib/db';
import { notFound } from 'next/navigation';
import BusinessChat from './BusinessChat';

export default async function BusinessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = getBusinessBySlug(slug);
  if (!business) notFound();

  return (
    <BusinessChat
      slug={slug}
      businessName={business.name}
      config={business.config}
    />
  );
}
