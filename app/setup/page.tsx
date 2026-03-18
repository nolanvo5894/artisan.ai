'use client';

import { useState, useRef, useCallback } from 'react';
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
  const [files, setFiles] = useState<{ name: string; content: string }[]>([]);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const effectiveType = businessType === 'Other' ? customType : businessType;

  const processFiles = useCallback(async (fileList: FileList) => {
    const newFiles: { name: string; content: string }[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.name.endsWith('.csv') && !file.name.endsWith('.tsv') && !file.name.endsWith('.txt') && !file.name.endsWith('.json') && !file.name.endsWith('.md')) {
        continue;
      }
      const content = await file.text();
      newFiles.push({ name: file.name, content });
    }
    setFiles(prev => {
      const updated = [...prev, ...newFiles];
      setCatalogData(updated.map(f => `--- ${f.name} ---\n${f.content}`).join('\n\n'));
      return updated;
    });
  }, []);

  const removeFile = (index: number) => {
    setFiles(prev => {
      const updated = prev.filter((_, i) => i !== index);
      setCatalogData(updated.map(f => `--- ${f.name} ---\n${f.content}`).join('\n\n'));
      return updated;
    });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !effectiveType.trim() || files.length === 0) return;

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

      router.push(`/b/${data.business.slug}/dashboard`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-warm-border bg-paper px-4 py-3 text-foreground text-[14px] placeholder:text-ash focus:border-olive/40 focus:outline-none focus:ring-2 focus:ring-olive/10 transition-all';

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-warm-border bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/owner" className="flex items-center gap-2.5">
            <span className="font-heading text-xl text-foreground">Creative<span className="italic text-accent">AI</span></span>
          </Link>
          <Link href="/owner" className="text-[13px] text-clay hover:text-foreground transition-colors">
            Back to Dashboard
          </Link>
        </div>
      </nav>

      {/* Header */}
      <div className="px-6 pt-14 pb-10" style={{ background: 'linear-gradient(180deg, #FAF6F0 0%, #F7F3ED 100%)' }}>
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-ash text-xs tracking-[0.25em] uppercase mb-4 animate-fade-in-up">New Business</p>
          <h1 className="font-heading text-3xl md:text-4xl font-light text-foreground mb-3 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            Set Up Your Storefront
          </h1>
          <p className="text-clay text-sm max-w-md mx-auto animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Add your details and upload your catalog. We&apos;ll create an AI-powered site in seconds.
          </p>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-6 py-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Business Name */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-ash mb-2">
              Business Name <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bloom & Vine Florals"
              className={inputClass}
              required
            />
          </div>

          {/* Business Type */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-ash mb-2">
              Business Type <span className="text-accent">*</span>
            </label>
            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className={inputClass}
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
                className={`mt-2 ${inputClass}`}
                required
              />
            )}
          </div>

          {/* Description */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-ash mb-2">
              Description <span className="text-ash font-normal">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Style, specialties, what makes you unique..."
              className={inputClass}
              rows={3}
            />
          </div>

          {/* Catalog & Pricing */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-ash mb-2">
              Catalog & Pricing <span className="text-accent">*</span>
            </label>
            <p className="text-clay text-[12px] mb-3">
              Upload your services, menu, and pricing as CSV, TSV, JSON, TXT, or Markdown.
            </p>

            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-all ${
                dragging
                  ? 'border-olive bg-olive/[0.03]'
                  : 'border-warm-border bg-cream/50 hover:border-olive/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,.json,.md"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && processFiles(e.target.files)}
              />
              <div className="w-12 h-12 rounded-xl bg-warm-border/40 flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-ash" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <p className="text-[13px] font-medium text-foreground mb-1">
                Drop files here or click to browse
              </p>
              <p className="text-[11px] text-ash">
                CSV, TSV, JSON, TXT, or Markdown
              </p>
            </div>

            {/* Uploaded files list */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((file, i) => (
                  <div key={i} className="flex items-center justify-between bg-paper border border-warm-border rounded-lg px-4 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <svg className="w-4 h-4 text-ash flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                      <span className="text-[13px] text-foreground font-medium truncate">{file.name}</span>
                      <span className="text-[11px] text-ash flex-shrink-0">
                        {(file.content.length / 1024).toFixed(1)} KB
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="text-ash hover:text-red-600 transition-colors ml-2 flex-shrink-0"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200/60 rounded-xl p-4 text-red-800 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !name.trim() || !effectiveType.trim() || files.length === 0}
            className="w-full rounded-xl bg-olive px-6 py-4 font-medium text-white text-[15px] transition-all hover:bg-olive-light disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Setting up your site...
              </span>
            ) : (
              'Create My Storefront'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
