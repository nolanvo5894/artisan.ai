'use client';

import { useRouter } from 'next/navigation';
import { useRole } from '@/lib/role-context';
import { useEffect } from 'react';

export default function RoleSelectionPage() {
  const { role, setRole } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (role === 'customer') router.replace('/browse');
    if (role === 'owner') router.replace('/owner');
  }, [role, router]);

  const handleSelect = (selected: 'customer' | 'owner') => {
    setRole(selected);
    router.push(selected === 'customer' ? '/browse' : '/owner');
  };

  if (role) return null;

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: 'linear-gradient(165deg, #F7F3ED 0%, #FFF8F0 35%, #F2EDE5 100%)' }}>
      {/* Decorative radials */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden>
        <div className="absolute -top-[300px] -right-[200px] w-[700px] h-[700px] rounded-full opacity-[0.035]" style={{ background: 'radial-gradient(circle, #BF4D30 0%, transparent 70%)' }} />
        <div className="absolute -bottom-[200px] -left-[200px] w-[600px] h-[600px] rounded-full opacity-[0.03]" style={{ background: 'radial-gradient(circle, #3A5244 0%, transparent 70%)' }} />
      </div>

      {/* Content */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-20">
        {/* Brand */}
        <div className="mb-20 text-center animate-fade-in-up">
          <p className="text-ash text-xs font-medium tracking-[0.3em] uppercase mb-6">Welcome to</p>
          <h1 className="font-heading text-6xl md:text-8xl font-light tracking-tight text-foreground leading-none">
            artisan<span className="italic text-accent font-normal">.ai</span>
          </h1>
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className="w-8 h-px bg-warm-border" />
            <p className="text-clay text-sm tracking-wide">Where artistry meets intelligence</p>
            <div className="w-8 h-px bg-warm-border" />
          </div>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl w-full">
          {/* Customer */}
          <button
            onClick={() => handleSelect('customer')}
            className="group relative bg-paper rounded-2xl border border-warm-border p-9 text-left transition-all duration-500 hover:-translate-y-1.5 animate-fade-in-up"
            style={{ animationDelay: '0.15s', boxShadow: '0 1px 3px rgba(30,26,22,0.04)' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 30px rgba(30,26,22,0.08), 0 2px 8px rgba(30,26,22,0.04)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(30,26,22,0.04)'; }}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="w-12 h-12 rounded-xl bg-accent/[0.07] flex items-center justify-center">
                <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </div>
              <div className="w-7 h-7 rounded-full border border-warm-border flex items-center justify-center group-hover:border-accent group-hover:bg-accent/[0.05] transition-all duration-300">
                <svg className="w-3 h-3 text-ash group-hover:text-accent transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            <h2 className="font-heading text-2xl text-foreground mb-2 group-hover:text-accent transition-colors duration-300">
              I&apos;m a Customer
            </h2>
            <p className="text-clay text-[13px] leading-relaxed">
              Discover creative studios, share your vision, and receive bespoke proposals with AI-crafted mockups and pricing.
            </p>
          </button>

          {/* Owner */}
          <button
            onClick={() => handleSelect('owner')}
            className="group relative bg-paper rounded-2xl border border-warm-border p-9 text-left transition-all duration-500 hover:-translate-y-1.5 animate-fade-in-up"
            style={{ animationDelay: '0.25s', boxShadow: '0 1px 3px rgba(30,26,22,0.04)' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 30px rgba(30,26,22,0.08), 0 2px 8px rgba(30,26,22,0.04)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 3px rgba(30,26,22,0.04)'; }}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="w-12 h-12 rounded-xl bg-olive/[0.07] flex items-center justify-center">
                <svg className="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016A3.001 3.001 0 0021 9.349m-18 0a2.999 2.999 0 013.397-1.98L6 5.25h12l.348 2.12a2.999 2.999 0 012.402 1.98" />
                </svg>
              </div>
              <div className="w-7 h-7 rounded-full border border-warm-border flex items-center justify-center group-hover:border-olive group-hover:bg-olive/[0.05] transition-all duration-300">
                <svg className="w-3 h-3 text-ash group-hover:text-olive transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            <h2 className="font-heading text-2xl text-foreground mb-2 group-hover:text-olive transition-colors duration-300">
              I&apos;m a Business Owner
            </h2>
            <p className="text-clay text-[13px] leading-relaxed">
              Launch your AI-powered storefront, automate proposals, and manage your creative pipeline effortlessly.
            </p>
          </button>
        </div>
      </div>

      {/* Footer line */}
      <div className="relative text-center pb-8">
        <p className="text-ash text-[11px] tracking-wider">AI-POWERED CREATIVE MARKETPLACE</p>
      </div>
    </div>
  );
}
