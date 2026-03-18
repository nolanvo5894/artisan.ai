'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const BUSINESS_TYPES = [
  'Bakery',
  'Photography',
  'Florist',
  'Event Planner',
  'Catering',
  'Custom Jewelry',
  'Tattoo Artist',
  'Other',
];

export default function SetupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [customType, setCustomType] = useState('');
  const [description, setDescription] = useState('');
  const [catalogData, setCatalogData] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveType = businessType === 'Other' ? customType : businessType;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !effectiveType.trim() || !catalogData.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/businesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          business_type: effectiveType.trim(),
          description: description.trim() || null,
          catalog_data: catalogData.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create business');

      router.push(`/b/${data.business.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Platform nav */}
      <nav className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">✨</span>
            <span className="font-bold text-xl text-stone-900">CreativeAI</span>
          </Link>
          <Link href="/" className="text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors">
            Back to Home
          </Link>
        </div>
      </nav>

      <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-16 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-stone-900 mb-4">
            Set Up Your AI Business Site
          </h1>
          <p className="text-lg text-stone-500">
            Fill in your business details and paste your catalog. We&apos;ll create a branded AI-powered site in seconds.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Business Name */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Business Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bloom & Vine Florals"
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              required
            />
          </div>

          {/* Business Type */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Business Type <span className="text-red-500">*</span>
            </label>
            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              required
            >
              <option value="">Select a type...</option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {businessType === 'Other' && (
              <input
                type="text"
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                placeholder="Enter your business type"
                className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                required
              />
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Description <span className="text-stone-400">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us about your business — style, specialties, what makes you unique..."
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              rows={3}
            />
          </div>

          {/* Catalog & Pricing */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Catalog & Pricing <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-stone-400 mb-2">
              Paste your services, menu, pricing, packages — any format works. The more detail, the better the AI proposals.
            </p>
            <textarea
              value={catalogData}
              onChange={(e) => setCatalogData(e.target.value)}
              placeholder={`Example:\n\nFamily Portrait Session - $250\n- 1 hour outdoor shoot\n- 20 edited digital photos\n- Online gallery\n\nWedding Photography Package - $2,500\n- 8 hours coverage\n- Second photographer\n- 500+ edited photos\n- Engagement session included`}
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 font-mono text-sm"
              rows={10}
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !name.trim() || !effectiveType.trim() || !catalogData.trim()}
            className="w-full rounded-xl bg-indigo-500 px-6 py-4 font-semibold text-white text-lg transition-all hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Setting up your site...
              </span>
            ) : (
              'Create My AI Business Site'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
