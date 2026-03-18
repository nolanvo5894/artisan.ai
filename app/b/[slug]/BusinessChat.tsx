'use client';

import { useState } from 'react';
import ChatInput from '@/components/ChatInput';
import ProposalList from '@/components/ProposalList';
import type { ProposalOption, BusinessConfig } from '@/lib/db';

const accentMap: Record<string, { bubble: string; chip: string; spinner: string }> = {
  pink:   { bubble: 'bg-rose-700',    chip: 'hover:border-rose-300 hover:text-rose-700',    spinner: 'text-rose-600' },
  blue:   { bubble: 'bg-sky-700',     chip: 'hover:border-sky-300 hover:text-sky-700',      spinner: 'text-sky-600' },
  green:  { bubble: 'bg-emerald-700', chip: 'hover:border-emerald-300 hover:text-emerald-700', spinner: 'text-emerald-600' },
  amber:  { bubble: 'bg-amber-700',   chip: 'hover:border-amber-300 hover:text-amber-700',  spinner: 'text-amber-600' },
  purple: { bubble: 'bg-purple-700',  chip: 'hover:border-purple-300 hover:text-purple-700', spinner: 'text-purple-600' },
  red:    { bubble: 'bg-red-700',     chip: 'hover:border-red-300 hover:text-red-700',      spinner: 'text-red-600' },
  indigo: { bubble: 'bg-indigo-700',  chip: 'hover:border-indigo-300 hover:text-indigo-700', spinner: 'text-indigo-600' },
  teal:   { bubble: 'bg-teal-700',    chip: 'hover:border-teal-300 hover:text-teal-700',    spinner: 'text-teal-600' },
  orange: { bubble: 'bg-orange-700',  chip: 'hover:border-orange-300 hover:text-orange-700', spinner: 'text-orange-600' },
};

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface BusinessChatProps {
  slug: string;
  businessName: string;
  config: BusinessConfig;
}

export default function BusinessChat({ slug, businessName, config }: BusinessChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [proposals, setProposals] = useState<ProposalOption[] | null>(null);
  const [proposalId, setProposalId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  const color = config.primary_color || 'blue';
  const colors = accentMap[color] || accentMap.blue;

  const handleSend = async (message: string) => {
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setLoading(true);
    setError(null);
    setProposals(null);
    setSelectedIndex(null);
    setBooked(false);

    try {
      const res = await fetch(`/api/b/${slug}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate proposals');

      setProposals(data.options);
      setProposalId(data.proposal_id);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Here are 3 ${config.proposal_noun} proposals tailored to your vision. Each offers a unique approach — take a look and choose your favorite:`,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I had trouble creating proposals. Please try again!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (index: number) => {
    setSelectedIndex(index);
  };

  const handleBook = async () => {
    if (selectedIndex === null || !proposalId) return;
    try {
      await fetch(`/api/b/${slug}/proposals/${proposalId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'booked', selected_option: selectedIndex }),
      });
      setBooked(true);
    } catch {
      setError('Failed to book. Please try again.');
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="px-6 pt-14 pb-10" style={{ background: 'linear-gradient(180deg, #FAF6F0 0%, #F7F3ED 100%)' }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-ash text-xs tracking-[0.25em] uppercase mb-4 animate-fade-in-up">Tell us your vision</p>
          <h1 className="font-heading text-3xl md:text-4xl font-light text-foreground mb-3 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            {config.tagline}
          </h1>
          <p className="text-clay text-sm max-w-lg mx-auto animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Describe what you&apos;re looking for, and our AI will craft 3 bespoke {config.proposal_noun} proposals with mockups and pricing.
          </p>
        </div>
      </div>

      {/* Chat area */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Messages */}
        <div className="space-y-4 mb-6">
          {messages.length === 0 && (
            <div className="text-center py-10 animate-fade-in">
              <p className="text-ash text-xs tracking-wider uppercase mb-5">Try something like</p>
              <div className="flex flex-wrap gap-2.5 justify-center max-w-xl mx-auto">
                {(config.suggestion_chips.length > 0 ? config.suggestion_chips : [
                  `I need a custom ${config.item_noun} for a special occasion`,
                ]).map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className={`text-[13px] text-clay bg-paper border border-warm-border rounded-full px-4 py-2 ${colors.chip} transition-all duration-200 hover:-translate-y-0.5`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
            >
              <div
                className={`max-w-xl rounded-2xl px-5 py-3 text-[14px] leading-relaxed ${
                  msg.role === 'user'
                    ? `${colors.bubble} text-white`
                    : 'bg-paper border border-warm-border text-foreground'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start animate-fade-in-up">
              <div className="bg-paper border border-warm-border rounded-2xl px-5 py-3 text-clay text-sm">
                <div className="flex items-center gap-2.5">
                  <svg className={`animate-spin h-3.5 w-3.5 ${colors.spinner}`} viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Crafting your proposals...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200/60 rounded-xl p-4 mb-6 text-red-800 text-sm">
            {error}
          </div>
        )}

        {/* Proposals */}
        {proposals && (
          <div className="mb-8 animate-fade-in-up">
            <ProposalList
              options={proposals}
              selectedIndex={selectedIndex}
              onSelect={handleSelect}
            />

            {selectedIndex !== null && !booked && (
              <div className="mt-8 text-center animate-fade-in-up">
                <button
                  onClick={handleBook}
                  className="bg-accent text-white px-8 py-3.5 rounded-xl text-sm font-medium transition-all hover:bg-accent-hover active:scale-[0.98]"
                >
                  Book &quot;{proposals[selectedIndex].name}&quot; &mdash; ${proposals[selectedIndex].pricing.total}
                </button>
              </div>
            )}

            {booked && (
              <div className="mt-8 text-center bg-olive/[0.04] border border-olive/20 rounded-2xl p-8 animate-scale-in">
                <div className="w-12 h-12 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-5 h-5 text-olive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <h3 className="font-heading text-lg text-foreground mb-2">Booking Confirmed</h3>
                <p className="text-clay text-sm max-w-md mx-auto">
                  Your &quot;{proposals[selectedIndex!].name}&quot; has been sent to {businessName} for review.
                  You&apos;ll hear back within 24 hours.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Input */}
        <div className="sticky bottom-0 bg-gradient-to-t from-cream via-cream pt-4 pb-6">
          <ChatInput
            onSend={handleSend}
            disabled={loading}
            placeholder={`Describe your dream ${config.item_noun}...`}
            accentColor={color}
          />
        </div>
      </div>
    </div>
  );
}
