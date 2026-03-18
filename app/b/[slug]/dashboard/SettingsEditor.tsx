'use client';

import { useState } from 'react';
import type { Business } from '@/lib/db';

const COLOR_OPTIONS = ['pink', 'blue', 'green', 'amber', 'purple', 'red', 'indigo', 'teal', 'orange'];

const COLOR_PREVIEW: Record<string, string> = {
  pink: 'bg-pink-400',
  blue: 'bg-blue-400',
  green: 'bg-green-400',
  amber: 'bg-amber-400',
  purple: 'bg-purple-400',
  red: 'bg-red-400',
  indigo: 'bg-indigo-400',
  teal: 'bg-teal-400',
  orange: 'bg-orange-400',
};

interface SettingsEditorProps {
  slug: string;
  business: Business;
  onUpdate: () => void;
}

export default function SettingsEditor({ slug, business, onUpdate }: SettingsEditorProps) {
  const [name, setName] = useState(business.name);
  const [description, setDescription] = useState(business.description || '');
  const [emoji, setEmoji] = useState(business.config.emoji || '');
  const [tagline, setTagline] = useState(business.config.tagline || '');
  const [primaryColor, setPrimaryColor] = useState(business.config.primary_color || 'blue');
  const [proposalNoun, setProposalNoun] = useState(business.config.proposal_noun || '');
  const [itemNoun, setItemNoun] = useState(business.config.item_noun || '');
  const [chips, setChips] = useState<string[]>(business.config.suggestion_chips || []);
  const [chipInput, setChipInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDirty =
    name !== business.name ||
    description !== (business.description || '') ||
    emoji !== (business.config.emoji || '') ||
    tagline !== (business.config.tagline || '') ||
    primaryColor !== (business.config.primary_color || 'blue') ||
    proposalNoun !== (business.config.proposal_noun || '') ||
    itemNoun !== (business.config.item_noun || '') ||
    JSON.stringify(chips) !== JSON.stringify(business.config.suggestion_chips || []);

  const addChip = () => {
    const val = chipInput.trim();
    if (val && !chips.includes(val)) {
      setChips(prev => [...prev, val]);
      setChipInput('');
    }
  };

  const removeChip = (index: number) => {
    setChips(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch(`/api/businesses/${slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          config: {
            emoji,
            tagline,
            primary_color: primaryColor,
            proposal_noun: proposalNoun,
            item_noun: itemNoun,
            suggestion_chips: chips,
          },
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
      }
      setSaved(true);
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-warm-border bg-paper px-4 py-3 text-foreground text-[14px] placeholder:text-ash focus:border-olive/40 focus:outline-none focus:ring-2 focus:ring-olive/10 transition-all';
  const labelClass = 'block text-[11px] font-medium uppercase tracking-wider text-ash mb-2';

  return (
    <div className="max-w-2xl space-y-10">
      {/* Business Info */}
      <section>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ash mb-5">Business Info</h3>
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setSaved(false); }}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); setSaved(false); }}
              placeholder="Style, specialties, what makes you unique..."
              className={inputClass}
              rows={3}
            />
          </div>
        </div>
      </section>

      {/* Branding */}
      <section>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ash mb-5">Branding</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Emoji</label>
              <input
                type="text"
                value={emoji}
                onChange={(e) => { setEmoji(e.target.value); setSaved(false); }}
                placeholder="🧁"
                className={inputClass}
                maxLength={4}
              />
            </div>
            <div>
              <label className={labelClass}>Primary Color</label>
              <select
                value={primaryColor}
                onChange={(e) => { setPrimaryColor(e.target.value); setSaved(false); }}
                className={inputClass}
              >
                {COLOR_OPTIONS.map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
              <div className="flex gap-1.5 mt-2">
                {COLOR_OPTIONS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setPrimaryColor(c); setSaved(false); }}
                    className={`w-6 h-6 rounded-full ${COLOR_PREVIEW[c]} transition-all ${
                      primaryColor === c ? 'ring-2 ring-offset-2 ring-foreground/30 scale-110' : 'opacity-60 hover:opacity-100'
                    }`}
                    title={c}
                  />
                ))}
              </div>
            </div>
          </div>
          <div>
            <label className={labelClass}>Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => { setTagline(e.target.value); setSaved(false); }}
              placeholder="Your catchy tagline"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Terminology */}
      <section>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ash mb-5">Terminology</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Proposal Noun</label>
            <input
              type="text"
              value={proposalNoun}
              onChange={(e) => { setProposalNoun(e.target.value); setSaved(false); }}
              placeholder="e.g., cake, bouquet"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Item Noun</label>
            <input
              type="text"
              value={itemNoun}
              onChange={(e) => { setItemNoun(e.target.value); setSaved(false); }}
              placeholder="e.g., tier, arrangement"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Suggestion Chips */}
      <section>
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-ash mb-5">Suggestion Chips</h3>
        <p className="text-clay text-[12px] mb-3">
          Quick-start prompts shown to customers on your storefront.
        </p>
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {chips.map((chip, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 bg-cream border border-warm-border rounded-full px-3 py-1.5 text-[13px] text-foreground"
              >
                {chip}
                <button
                  type="button"
                  onClick={() => { removeChip(i); setSaved(false); }}
                  className="text-ash hover:text-red-600 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            type="text"
            value={chipInput}
            onChange={(e) => setChipInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addChip(); } }}
            placeholder="Add a suggestion chip..."
            className={inputClass}
          />
          <button
            type="button"
            onClick={addChip}
            disabled={!chipInput.trim()}
            className="px-4 py-3 rounded-xl border border-warm-border text-[13px] font-medium text-clay hover:text-foreground hover:border-foreground/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            Add
          </button>
        </div>
      </section>

      {error && (
        <div className="bg-red-50 border border-red-200/60 rounded-xl p-4 text-red-800 text-sm">
          {error}
        </div>
      )}

      {saved && (
        <div className="bg-olive/5 border border-olive/20 rounded-xl p-4 text-olive text-sm">
          Settings saved successfully.
        </div>
      )}

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={!isDirty || saving}
        className={`rounded-xl px-6 py-3 font-medium text-[14px] transition-all ${
          isDirty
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
            Saving...
          </span>
        ) : (
          'Save Settings'
        )}
      </button>
    </div>
  );
}
