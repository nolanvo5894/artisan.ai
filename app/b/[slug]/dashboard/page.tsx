import { getBusinessBySlug } from '@/lib/db';
import { notFound } from 'next/navigation';
import BusinessDashboard from './BusinessDashboard';

export default async function DashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const business = getBusinessBySlug(slug);
  if (!business) notFound();

  return (
    <BusinessDashboard business={JSON.parse(JSON.stringify(business))} />
  );
}
