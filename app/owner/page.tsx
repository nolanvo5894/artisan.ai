'use client';

import Link from 'next/link';
import { useRole } from '@/lib/role-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Business } from '@/lib/db';

export default function OwnerPage() {
  const { role, clearRole } = useRole();
  const router = useRouter();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role !== 'owner') {
      router.replace('/');
      return;
    }
    fetch('/api/businesses')
      .then(res => res.json())
      .then(data => setBusinesses(data.businesses || []))
      .catch(err => console.error('Failed to load businesses:', err))
      .finally(() => setLoading(false));
  }, [role, router]);

  if (role !== 'owner') return null;

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-warm-border bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/owner" className="flex items-center gap-2.5">
            <span className="font-heading text-xl text-foreground">Creative<span className="italic text-accent">AI</span></span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/setup" className="text-[13px] font-medium text-olive hover:text-olive-light transition-colors flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Business
            </Link>
            <span className="text-[11px] tracking-wider uppercase text-olive bg-olive/[0.06] px-3 py-1 rounded-full font-medium">Owner</span>
            <button
              onClick={() => { clearRole(); router.push('/'); }}
              className="text-[13px] text-ash hover:text-foreground transition-colors"
            >
              Switch Role
            </button>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="px-6 pt-12 pb-8" style={{ background: 'linear-gradient(180deg, #F4F0EA 0%, #F7F3ED 100%)' }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-ash text-xs tracking-[0.25em] uppercase mb-3 animate-fade-in-up">Dashboard</p>
          <h1 className="font-heading text-3xl font-light text-foreground mb-2 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            Your Businesses
          </h1>
          <p className="text-clay text-sm animate-fade-in-up" style={{ animationDelay: '0.1s' }}>Manage storefronts and review incoming proposals.</p>
        </div>
      </div>

      {/* Business list */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-3 text-clay">
              <svg className="animate-spin h-4 w-4 text-olive" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-sm">Loading businesses...</span>
            </div>
          </div>
        ) : businesses.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-olive/[0.06] flex items-center justify-center mx-auto mb-5">
              <svg className="w-7 h-7 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016A3.001 3.001 0 0021 9.349m-18 0a2.999 2.999 0 013.397-1.98L6 5.25h12l.348 2.12a2.999 2.999 0 012.402 1.98" />
              </svg>
            </div>
            <h2 className="font-heading text-xl text-foreground mb-2">No businesses yet</h2>
            <p className="text-clay text-sm mb-8">Create your first AI-powered storefront to start receiving proposals.</p>
            <Link
              href="/setup"
              className="inline-block bg-olive text-white px-6 py-3 rounded-xl text-sm font-medium hover:bg-olive-light transition-colors active:scale-[0.98]"
            >
              Create Your First Business
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {businesses.map((biz, i) => (
              <div
                key={biz.id}
                className="bg-paper rounded-2xl border border-warm-border p-6 flex items-center justify-between transition-all duration-300 hover:border-olive/20 animate-fade-in-up"
                style={{
                  animationDelay: `${0.05 * i}s`,
                  boxShadow: '0 1px 2px rgba(30,26,22,0.03)',
                }}
              >
                <div className="flex items-center gap-5">
                  <span className="text-2xl w-11 h-11 rounded-xl bg-cream flex items-center justify-center">{biz.config.emoji}</span>
                  <div>
                    <h3 className="font-heading text-lg text-foreground">{biz.name}</h3>
                    <p className="text-ash text-xs tracking-wider uppercase">{biz.business_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/b/${biz.slug}`}
                    className="text-[13px] text-clay border border-warm-border rounded-lg px-4 py-2 hover:border-foreground/20 hover:text-foreground transition-all"
                  >
                    Preview
                  </Link>
                  <Link
                    href={`/b/${biz.slug}/dashboard`}
                    className="text-[13px] text-white bg-olive rounded-lg px-4 py-2 hover:bg-olive-light transition-colors"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
