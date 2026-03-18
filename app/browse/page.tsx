'use client';

import Link from 'next/link';
import { useRole } from '@/lib/role-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Business } from '@/lib/db';

export default function BrowsePage() {
  const { role, clearRole } = useRole();
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role !== 'customer') {
      router.replace('/');
      return;
    }
    fetch('/api/businesses')
      .then(res => res.json())
      .then(data => setBusinesses(data.businesses || []))
      .catch(err => console.error('Failed to load businesses:', err))
      .finally(() => setLoading(false));
  }, [role, router]);

  if (role !== 'customer') return null;

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-warm-border bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/browse" className="flex items-center gap-2.5">
            <span className="font-heading text-xl text-foreground">Creative<span className="italic text-accent">AI</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[11px] tracking-wider uppercase text-accent bg-accent/[0.06] px-3 py-1 rounded-full font-medium">Customer</span>
            <button
              onClick={() => { clearRole(); router.push('/'); }}
              className="text-[13px] text-ash hover:text-foreground transition-colors"
            >
              Switch Role
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="px-6 pt-16 pb-12" style={{ background: 'linear-gradient(180deg, #FAF6F0 0%, #F7F3ED 100%)' }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-ash text-xs tracking-[0.25em] uppercase mb-4 animate-fade-in-up">Explore</p>
          <h1 className="font-heading text-4xl md:text-5xl font-light text-foreground mb-4 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            Find Your Creative Partner
          </h1>
          <p className="text-clay text-base max-w-lg mx-auto animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Browse studios, describe your vision, and get AI-powered proposals with mockups and pricing in seconds.
          </p>
        </div>
      </div>

      {/* Business gallery */}
      <div className="max-w-5xl mx-auto px-6 py-10">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-3 text-clay">
              <svg className="animate-spin h-4 w-4 text-accent" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-sm">Loading studios...</span>
            </div>
          </div>
        ) : businesses.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-warm-border/50 flex items-center justify-center mx-auto mb-5">
              <svg className="w-7 h-7 text-ash" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="font-heading text-xl text-foreground mb-2">No studios yet</h2>
            <p className="text-clay text-sm">Check back soon — creative businesses are joining the platform.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {businesses.map((biz, i) => (
              <Link
                key={biz.id}
                href={`/b/${biz.slug}`}
                className="group bg-paper rounded-2xl border border-warm-border p-7 transition-all duration-400 hover:-translate-y-1 animate-fade-in-up"
                style={{
                  animationDelay: `${0.05 * i}s`,
                  boxShadow: '0 1px 2px rgba(30,26,22,0.03)',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(30,26,22,0.07)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 2px rgba(30,26,22,0.03)'; }}
              >
                <div className="flex items-start justify-between mb-5">
                  <span className="text-3xl">{biz.config.emoji}</span>
                  <svg className="w-4 h-4 text-warm-border group-hover:text-accent transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                  </svg>
                </div>
                <h3 className="font-heading text-lg text-foreground mb-1 group-hover:text-accent transition-colors duration-300">{biz.name}</h3>
                <p className="text-ash text-xs tracking-wider uppercase mb-3">{biz.business_type}</p>
                {biz.description && (
                  <p className="text-clay text-[13px] leading-relaxed line-clamp-2">{biz.description}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
