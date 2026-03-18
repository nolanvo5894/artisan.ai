import { getBusinessBySlug } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import RoleNav from './RoleNav';

export default async function BusinessLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = getBusinessBySlug(slug);
  if (!business) notFound();

  return (
    <>
      <nav className="border-b border-warm-border bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href={`/b/${slug}`} className="flex items-center gap-3">
            <span className="text-xl">{business.config.emoji}</span>
            <span className="font-heading text-lg text-foreground">{business.name}</span>
          </Link>
          <RoleNav slug={slug} proposalNoun={business.config.proposal_noun} />
        </div>
      </nav>
      {children}
    </>
  );
}
