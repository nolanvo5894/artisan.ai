'use client';

import { useState, useRef, useCallback } from 'react';

interface CatalogManagerProps {
  slug: string;
  catalogData: string | null;
  hasKb: boolean;
  onUpdate: () => void;
}

interface CatalogFile {
  name: string;
  content: string;
}

function parseCatalogFiles(data: string | null): CatalogFile[] {
  if (!data) return [];
  const parts = data.split(/--- (.+?) ---\n/);
  const files: CatalogFile[] = [];
  // parts[0] is before first marker (usually empty), then alternating name/content
  for (let i = 1; i < parts.length; i += 2) {
    const name = parts[i]?.trim();
    const content = parts[i + 1]?.trim() || '';
    if (name) files.push({ name, content });
  }
  // If no markers found but data exists, treat as single file
  if (files.length === 0 && data.trim()) {
    files.push({ name: 'catalog.txt', content: data.trim() });
  }
  return files;
}

function buildCatalogData(files: CatalogFile[]): string {
  return files.map(f => `--- ${f.name} ---\n${f.content}`).join('\n\n');
}

export default function CatalogManager({ slug, catalogData, hasKb, onUpdate }: CatalogManagerProps) {
  const [files, setFiles] = useState<CatalogFile[]>(() => parseCatalogFiles(catalogData));
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dirty, setDirty] = useState(false);

  const processFiles = useCallback(async (fileList: FileList) => {
    const newFiles: CatalogFile[] = [];
    for (const file of Array.from(fileList)) {
      if (!/\.(csv|tsv|txt|json|md)$/i.test(file.name)) continue;
      const content = await file.text();
      newFiles.push({ name: file.name, content });
    }
    setFiles(prev => [...prev, ...newFiles]);
    setDirty(true);
    setSaved(false);
  }, []);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setDirty(true);
    setSaved(false);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const catalog_data = buildCatalogData(files);
      const res = await fetch(`/api/businesses/${slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ catalog_data }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
      }
      setDirty(false);
      setSaved(true);
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-warm-border bg-paper px-4 py-3 text-foreground text-[14px] placeholder:text-ash focus:border-olive/40 focus:outline-none focus:ring-2 focus:ring-olive/10 transition-all';

  return (
    <div className="max-w-2xl space-y-8">
      {/* KB Status */}
      <div className="flex items-center gap-2.5">
        <span className={`w-2.5 h-2.5 rounded-full ${hasKb ? 'bg-olive' : 'bg-ash/40'}`} />
        <span className="text-[13px] text-clay">
          {hasKb ? 'Knowledge Base active' : 'No Knowledge Base'}
        </span>
      </div>

      {/* Current files */}
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ash mb-3">
          Current Files ({files.length})
        </h3>
        {files.length === 0 ? (
          <p className="text-clay text-sm">No catalog files uploaded yet.</p>
        ) : (
          <div className="space-y-2">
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

      {/* Upload zone */}
      <div>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ash mb-3">
          Upload Files
        </h3>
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
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200/60 rounded-xl p-4 text-red-800 text-sm">
          {error}
        </div>
      )}

      {saved && (
        <div className="bg-olive/5 border border-olive/20 rounded-xl p-4 text-olive text-sm">
          Catalog saved{hasKb ? ' and Knowledge Base re-indexed' : ''} successfully.
        </div>
      )}

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={!dirty || saving || files.length === 0}
        className={`rounded-xl px-6 py-3 font-medium text-[14px] transition-all ${
          dirty && files.length > 0
            ? 'bg-olive text-white hover:bg-olive-light active:scale-[0.98]'
            : 'bg-warm-border/50 text-ash cursor-not-allowed'
        }`}
      >
        {saving ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Saving & Re-indexing...
          </span>
        ) : (
          `Save & Re-index${hasKb ? '' : ' (creates KB)'}`
        )}
      </button>
    </div>
  );
}
