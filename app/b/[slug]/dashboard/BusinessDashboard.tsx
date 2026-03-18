'use client';

import { useState, useEffect, useCallback } from 'react';
import ProposalCard from '@/components/ProposalCard';
import type { Proposal } from '@/lib/db';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  sent: 'bg-green-100 text-green-800',
  booked: 'bg-purple-100 text-purple-800',
  rejected: 'bg-red-100 text-red-800',
};

interface BusinessDashboardProps {
  slug: string;
  businessName: string;
  proposalNoun: string;
}

export default function BusinessDashboard({ slug, businessName, proposalNoun }: BusinessDashboardProps) {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const fetchProposals = useCallback(async () => {
    try {
      const res = await fetch(`/api/b/${slug}/proposals`);
      const data = await res.json();
      setProposals(data.proposals || []);
    } catch (err) {
      console.error('Failed to fetch proposals:', err);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProposals();
    const interval = setInterval(fetchProposals, 5000);
    return () => clearInterval(interval);
  }, [fetchProposals]);

  const handleAction = async (id: string, action: string, selectedOption?: number) => {
    try {
      await fetch(`/api/b/${slug}/proposals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: action,
          owner_notes: notes[id] || undefined,
          selected_option: selectedOption,
        }),
      });
      await fetchProposals();
    } catch (err) {
      console.error('Failed to update proposal:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-stone-500">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading proposals...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-stone-900">{businessName} Dashboard</h1>
            <p className="text-stone-500 mt-1">Review and approve AI-generated {proposalNoun} proposals</p>
          </div>
          <button
            onClick={fetchProposals}
            className="text-sm text-stone-500 border border-stone-200 rounded-lg px-4 py-2 hover:bg-stone-50 transition-colors"
          >
            Refresh
          </button>
        </div>

        {proposals.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">📋</p>
            <h2 className="text-xl font-semibold text-stone-700 mb-2">No proposals yet</h2>
            <p className="text-stone-400">When customers request {proposalNoun} proposals, they&apos;ll appear here for your review.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {proposals.map((proposal) => (
              <div key={proposal.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                {/* Header */}
                <div
                  className="p-6 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => setExpandedId(expandedId === proposal.id ? null : proposal.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold uppercase ${statusColors[proposal.status]}`}>
                          {proposal.status}
                        </span>
                        <span className="text-xs text-stone-400">
                          {new Date(proposal.created_at).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-stone-900 mb-1">Customer Request</h3>
                      <p className="text-stone-600">&quot;{proposal.customer_message}&quot;</p>
                      {proposal.selected_option !== null && (
                        <p className="mt-2 text-sm text-purple-600 font-medium">
                          Customer selected: {proposal.options[proposal.selected_option]?.name}
                        </p>
                      )}
                    </div>
                    <svg
                      className={`w-5 h-5 text-stone-400 transition-transform ${expandedId === proposal.id ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Expanded content */}
                {expandedId === proposal.id && (
                  <div className="border-t border-stone-200 p-6">
                    <h4 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-4">
                      Generated Proposals
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      {proposal.options.map((option, index) => (
                        <ProposalCard
                          key={index}
                          option={option}
                          index={index}
                          showSelectButton={false}
                          selected={proposal.selected_option === index}
                        />
                      ))}
                    </div>

                    {/* Owner actions */}
                    {proposal.status === 'pending' || proposal.status === 'booked' ? (
                      <div className="border-t border-stone-200 pt-4">
                        <div className="mb-4">
                          <label className="text-sm font-medium text-stone-700 mb-1 block">Owner Notes</label>
                          <textarea
                            value={notes[proposal.id] || ''}
                            onChange={(e) => setNotes(prev => ({ ...prev, [proposal.id]: e.target.value }))}
                            placeholder="Add notes about adjustments, special instructions..."
                            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            rows={2}
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleAction(proposal.id, 'approved')}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                          >
                            Approve & Send to Customer
                          </button>
                          <button
                            onClick={() => handleAction(proposal.id, 'rejected')}
                            className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      proposal.owner_notes && (
                        <div className="border-t border-stone-200 pt-4">
                          <p className="text-sm text-stone-500">
                            <strong>Owner Notes:</strong> {proposal.owner_notes}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
