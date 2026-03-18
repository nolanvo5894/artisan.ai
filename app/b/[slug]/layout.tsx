import { getBusinessBySlug } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const colorMap: Record<string, string> = {
  pink: 'hover:text-pink-600',
  blue: 'hover:text-blue-600',
  green: 'hover:text-green-600',
  amber: 'hover:text-amber-600',
  purple: 'hover:text-purple-600',
  red: 'hover:text-red-600',
  indigo: 'hover:text-indigo-600',
  teal: 'hover:text-teal-600',
  orange: 'hover:text-orange-600',
};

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

  const hoverColor = colorMap[business.config.primary_color] || 'hover:text-blue-600';

  return (
    <>
      <nav className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href={`/b/${slug}`} className="flex items-center gap-2">
            <span className="text-2xl">{business.config.emoji}</span>
            <span className="font-bold text-xl text-stone-900">{business.name}</span>
          </Link>
          <div className="flex gap-6 text-sm font-medium">
            <Link href={`/b/${slug}`} className={`text-stone-600 ${hoverColor} transition-colors`}>
              Get a {business.config.proposal_noun}
            </Link>
            <Link href={`/b/${slug}/dashboard`} className={`text-stone-600 ${hoverColor} transition-colors`}>
              Owner Dashboard
            </Link>
            <Link href="/" className="text-stone-400 hover:text-stone-600 transition-colors">
              Platform
            </Link>
          </div>
        </div>
      </nav>
      {children}
    </>
  );
}
