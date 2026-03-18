'use client';

import { useState, useEffect, useCallback } from 'react';
import ProposalCard from '@/components/ProposalCard';
import CatalogManager from './CatalogManager';
import SettingsEditor from './SettingsEditor';
import type { Proposal, Business } from '@/lib/db';

const statusStyles: Record<string, { bg: string; text: string }> = {
  pending:  { bg: 'bg-gilt/10', text: 'text-gilt' },
  approved: { bg: 'bg-sky-100/60', text: 'text-sky-700' },
  sent:     { bg: 'bg-olive/10', text: 'text-olive' },
  booked:   { bg: 'bg-purple-100/60', text: 'text-purple-700' },
  rejected: { bg: 'bg-red-100/60', text: 'text-red-700' },
};

type Tab = 'proposals' | 'catalog' | 'settings';

const TABS: { key: Tab; label: string }[] = [
  { key: 'proposals', label: 'Proposals' },
  { key: 'catalog', label: 'Catalog' },
  { key: 'settings', label: 'Settings' },
];

interface BusinessDashboardProps {
  business: Business;
}

export default function BusinessDashboard({ business: initialBusiness }: BusinessDashboardProps) {
  const [business, setBusiness] = useState<Business>(initialBusiness);
  const [activeTab, setActiveTab] = useState<Tab>('proposals');
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const slug = business.slug;
  const proposalNoun = business.config.proposal_noun;

  const refreshBusiness = useCallback(async () => {
    try {
      const res = await fetch(`/api/businesses/${slug}`);
      const data = await res.json();
      if (data.business) setBusiness(data.business);
    } catch (err) {
      console.error('Failed to refresh business:', err);
    }
  }, [slug]);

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

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="px-6 pt-10 pb-0" style={{ background: 'linear-gradient(180deg, #F4F0EA 0%, #F7F3ED 100%)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between pb-6">
            <div>
              <p className="text-ash text-xs tracking-[0.25em] uppercase mb-2">Dashboard</p>
              <h1 className="font-heading text-2xl font-light text-foreground">{business.name}</h1>
              <p className="text-clay text-sm mt-1">
                {activeTab === 'proposals' && `Review and manage ${proposalNoun} proposals`}
                {activeTab === 'catalog' && 'Manage your catalog and pricing data'}
                {activeTab === 'settings' && 'Update your business settings'}
              </p>
            </div>
            {activeTab === 'proposals' && (
              <button
                onClick={fetchProposals}
                className="text-[13px] text-clay border border-warm-border rounded-lg px-4 py-2 hover:border-foreground/20 hover:text-foreground transition-all"
              >
                Refresh
              </button>
            )}
          </div>

          {/* Tab bar */}
          <div className="flex gap-0 border-b border-warm-border">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-[13px] font-medium transition-all relative ${
                  activeTab === tab.key
                    ? 'text-olive'
                    : 'text-clay hover:text-foreground'
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-olive rounded-t" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {activeTab === 'proposals' && (
          <ProposalsTab
            proposals={proposals}
            loading={loading}
            proposalNoun={proposalNoun}
            expandedId={expandedId}
            setExpandedId={setExpandedId}
            notes={notes}
            setNotes={setNotes}
            handleAction={handleAction}
          />
        )}

        {activeTab === 'catalog' && (
          <CatalogManager
            slug={slug}
            catalogData={business.catalog_data}
            hasKb={!!business.kb_uuid}
            onUpdate={refreshBusiness}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsEditor
            slug={slug}
            business={business}
            onUpdate={refreshBusiness}
          />
        )}
      </div>
    </div>
  );
}

// Extracted proposals tab content
function ProposalsTab({
  proposals,
  loading,
  proposalNoun,
  expandedId,
  setExpandedId,
  notes,
  setNotes,
  handleAction,
}: {
  proposals: Proposal[];
  loading: boolean;
  proposalNoun: string;
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
  notes: Record<string, string>;
  setNotes: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleAction: (id: string, action: string, selectedOption?: number) => void;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-clay">
          <svg className="animate-spin h-4 w-4 text-olive" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-sm">Loading proposals...</span>
        </div>
      </div>
    );
  }

  if (proposals.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-warm-border/30 flex items-center justify-center mx-auto mb-5">
          <svg className="w-7 h-7 text-ash" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <h2 className="font-heading text-xl text-foreground mb-2">No proposals yet</h2>
        <p className="text-clay text-sm">When customers request {proposalNoun} proposals, they&apos;ll appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {proposals.map((proposal, i) => (
        <div
          key={proposal.id}
          className="bg-paper rounded-2xl border border-warm-border overflow-hidden animate-fade-in-up"
          style={{ animationDelay: `${0.04 * i}s`, boxShadow: '0 1px 2px rgba(30,26,22,0.03)' }}
        >
          {/* Header */}
          <div
            className="p-6 cursor-pointer hover:bg-cream/50 transition-colors"
            onClick={() => setExpandedId(expandedId === proposal.id ? null : proposal.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2.5">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusStyles[proposal.status]?.bg} ${statusStyles[proposal.status]?.text}`}>
                    {proposal.status}
                  </span>
                  <span className="text-[11px] text-ash">
                    {new Date(proposal.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-foreground text-[15px] font-medium mb-1">&ldquo;{proposal.customer_message}&rdquo;</p>
                {proposal.selected_option !== null && (
                  <p className="text-sm text-purple-600 font-medium mt-1.5 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Customer selected: {proposal.options[proposal.selected_option]?.name}
                  </p>
                )}
              </div>
              <svg
                className={`w-4 h-4 text-ash transition-transform duration-200 ${expandedId === proposal.id ? 'rotate-180' : ''}`}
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
            <div className="border-t border-warm-border p-6">
              <h4 className="text-[10px] uppercase tracking-wider text-ash mb-5">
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
                <div className="border-t border-warm-border pt-5">
                  <div className="mb-4">
                    <label className="text-[11px] font-medium uppercase tracking-wider text-ash mb-1.5 block">Owner Notes</label>
                    <textarea
                      value={notes[proposal.id] || ''}
                      onChange={(e) => setNotes(prev => ({ ...prev, [proposal.id]: e.target.value }))}
                      placeholder="Add notes about adjustments, special instructions..."
                      className="w-full rounded-xl border border-warm-border bg-cream/50 px-4 py-3 text-sm text-foreground placeholder:text-ash focus:border-olive/40 focus:outline-none focus:ring-2 focus:ring-olive/10"
                      rows={2}
                    />
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => handleAction(proposal.id, 'approved')}
                      className="bg-olive text-white px-5 py-2.5 rounded-xl text-[13px] font-medium hover:bg-olive-light transition-colors"
                    >
                      Approve & Send
                    </button>
                    <button
                      onClick={() => handleAction(proposal.id, 'rejected')}
                      className="bg-red-50 text-red-700 px-5 py-2.5 rounded-xl text-[13px] font-medium hover:bg-red-100 transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                proposal.owner_notes && (
                  <div className="border-t border-warm-border pt-4">
                    <p className="text-sm text-clay">
                      <span className="font-medium text-foreground">Notes:</span> {proposal.owner_notes}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
