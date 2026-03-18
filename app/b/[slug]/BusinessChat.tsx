'use client';

import { useState } from 'react';
import ChatInput from '@/components/ChatInput';
import ProposalList from '@/components/ProposalList';
import type { ProposalOption, BusinessConfig } from '@/lib/db';

const colorBg: Record<string, string> = {
  pink: 'from-pink-50 via-white to-amber-50',
  blue: 'from-blue-50 via-white to-indigo-50',
  green: 'from-green-50 via-white to-emerald-50',
  amber: 'from-amber-50 via-white to-yellow-50',
  purple: 'from-purple-50 via-white to-pink-50',
  red: 'from-red-50 via-white to-orange-50',
  indigo: 'from-indigo-50 via-white to-blue-50',
  teal: 'from-teal-50 via-white to-cyan-50',
  orange: 'from-orange-50 via-white to-amber-50',
};

const colorBtn: Record<string, string> = {
  pink: 'bg-pink-500 hover:bg-pink-600',
  blue: 'bg-blue-500 hover:bg-blue-600',
  green: 'bg-green-500 hover:bg-green-600',
  amber: 'bg-amber-500 hover:bg-amber-600',
  purple: 'bg-purple-500 hover:bg-purple-600',
  red: 'bg-red-500 hover:bg-red-600',
  indigo: 'bg-indigo-500 hover:bg-indigo-600',
  teal: 'bg-teal-500 hover:bg-teal-600',
  orange: 'bg-orange-500 hover:bg-orange-600',
};

const colorBubble: Record<string, string> = {
  pink: 'bg-pink-500',
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  amber: 'bg-amber-500',
  purple: 'bg-purple-500',
  red: 'bg-red-500',
  indigo: 'bg-indigo-500',
  teal: 'bg-teal-500',
  orange: 'bg-orange-500',
};

const colorChip: Record<string, string> = {
  pink: 'hover:border-pink-300 hover:text-pink-600',
  blue: 'hover:border-blue-300 hover:text-blue-600',
  green: 'hover:border-green-300 hover:text-green-600',
  amber: 'hover:border-amber-300 hover:text-amber-600',
  purple: 'hover:border-purple-300 hover:text-purple-600',
  red: 'hover:border-red-300 hover:text-red-600',
  indigo: 'hover:border-indigo-300 hover:text-indigo-600',
  teal: 'hover:border-teal-300 hover:text-teal-600',
  orange: 'hover:border-orange-300 hover:text-orange-600',
};

const colorSpinner: Record<string, string> = {
  pink: 'text-pink-500',
  blue: 'text-blue-500',
  green: 'text-green-500',
  amber: 'text-amber-500',
  purple: 'text-purple-500',
  red: 'text-red-500',
  indigo: 'text-indigo-500',
  teal: 'text-teal-500',
  orange: 'text-orange-500',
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
  const bg = colorBg[color] || colorBg.blue;
  const btn = colorBtn[color] || colorBtn.blue;
  const bubble = colorBubble[color] || colorBubble.blue;
  const chip = colorChip[color] || colorChip.blue;
  const spinner = colorSpinner[color] || colorSpinner.blue;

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
          content: `Here are 3 ${config.proposal_noun} proposals tailored just for you! Each one brings a unique take on your vision. Take a look and pick your favorite:`,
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
      <div className={`bg-gradient-to-br ${bg} py-16 px-6`}>
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4">
            {config.tagline}
          </h1>
          <p className="text-lg text-stone-500 mb-8">
            Tell us what you&apos;re looking for in plain language, and our AI will craft 3 personalized {config.proposal_noun} proposals with pricing — in seconds.
          </p>
        </div>
      </div>

      {/* Chat area */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Messages */}
        <div className="space-y-4 mb-6">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-stone-400 text-sm mb-6">Try something like:</p>
              <div className="flex flex-wrap gap-3 justify-center">
                {(config.suggestion_chips.length > 0 ? config.suggestion_chips : [
                  `I need a custom ${config.item_noun} for a special occasion`,
                ]).map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className={`text-sm text-stone-600 bg-white border border-stone-200 rounded-full px-4 py-2 ${chip} transition-all`}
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
                className={`max-w-xl rounded-2xl px-5 py-3 ${
                  msg.role === 'user'
                    ? `${bubble} text-white`
                    : 'bg-white border border-stone-200 text-stone-700'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start animate-fade-in-up">
              <div className="bg-white border border-stone-200 rounded-2xl px-5 py-3 text-stone-500">
                <div className="flex items-center gap-2">
                  <svg className={`animate-spin h-4 w-4 ${spinner}`} viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating your custom proposals...
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-red-700 text-sm">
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
              <div className="mt-6 text-center animate-fade-in-up">
                <button
                  onClick={handleBook}
                  className={`${btn} text-white px-8 py-3 rounded-xl font-medium transition-all active:scale-95`}
                >
                  Book &quot;{proposals[selectedIndex].name}&quot; — ${proposals[selectedIndex].pricing.total}
                </button>
              </div>
            )}

            {booked && (
              <div className="mt-6 text-center bg-green-50 border border-green-200 rounded-xl p-6 animate-fade-in-up">
                <h3 className="text-lg font-bold text-green-800 mb-2">Booking Confirmed!</h3>
                <p className="text-green-700">
                  Your &quot;{proposals[selectedIndex!].name}&quot; has been sent to the {businessName} team for review.
                  We&apos;ll get back to you within 24 hours with final confirmation.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Input */}
        <div className="sticky bottom-0 bg-gradient-to-t from-[#faf9f7] via-[#faf9f7] pt-4 pb-6">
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
