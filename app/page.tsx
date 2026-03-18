import Link from 'next/link';
import { listBusinesses } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function LandingPage() {
  const businesses = listBusinesses();

  return (
    <div className="min-h-screen">
      {/* Platform nav */}
      <nav className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">✨</span>
            <span className="font-bold text-xl text-stone-900">CreativeAI</span>
          </Link>
          <Link href="/setup" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
            Create a Business
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-stone-900 mb-6">
            Create your AI-powered business site in seconds
          </h1>
          <p className="text-xl text-stone-500 mb-10 max-w-2xl mx-auto">
            Bakery, photographer, florist, or any creative business — paste your catalog, and get an AI-powered customer site with instant proposals and an owner dashboard.
          </p>
          <Link
            href="/setup"
            className="inline-block bg-indigo-500 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-indigo-600 transition-all active:scale-95"
          >
            Get Started
          </Link>
        </div>
      </div>

      {/* How it works */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-stone-900 text-center mb-10">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl mb-4">1</div>
            <h3 className="font-semibold text-stone-900 mb-2">Describe your business</h3>
            <p className="text-stone-500 text-sm">Tell us your business name, type, and paste your catalog with pricing.</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">2</div>
            <h3 className="font-semibold text-stone-900 mb-2">AI creates your site</h3>
            <p className="text-stone-500 text-sm">We generate a branded customer-facing page with AI-powered proposal generation.</p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">3</div>
            <h3 className="font-semibold text-stone-900 mb-2">Customers get proposals</h3>
            <p className="text-stone-500 text-sm">Customers describe what they want, and your AI generates 3 personalized proposals with pricing.</p>
          </div>
        </div>
      </div>

      {/* Business gallery */}
      {businesses.length > 0 && (
        <div className="max-w-4xl mx-auto px-6 pb-16">
          <h2 className="text-2xl font-bold text-stone-900 text-center mb-8">Businesses on the platform</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((biz) => (
              <Link
                key={biz.id}
                href={`/b/${biz.slug}`}
                className="bg-white rounded-2xl border border-stone-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <div className="text-4xl mb-3">{biz.config.emoji}</div>
                <h3 className="font-bold text-stone-900 text-lg mb-1">{biz.name}</h3>
                <p className="text-stone-500 text-sm mb-3">{biz.business_type}</p>
                {biz.description && (
                  <p className="text-stone-400 text-xs line-clamp-2">{biz.description}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
