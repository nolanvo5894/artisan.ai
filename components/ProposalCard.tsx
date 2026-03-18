'use client';

import type { ProposalOption } from '@/lib/db';

interface ProposalCardProps {
  option: ProposalOption;
  index: number;
  onSelect?: (index: number) => void;
  selected?: boolean;
  showSelectButton?: boolean;
}

const tierLabels = ['Good', 'Better', 'Best'];
const tierColors = [
  'border-stone-300 bg-stone-50',
  'border-pink-300 bg-pink-50',
  'border-amber-300 bg-amber-50',
];
const tierBadgeColors = [
  'bg-stone-200 text-stone-700',
  'bg-pink-200 text-pink-700',
  'bg-amber-200 text-amber-700',
];

export default function ProposalCard({ option, index, onSelect, selected, showSelectButton = true }: ProposalCardProps) {
  return (
    <div
      className={`rounded-2xl border-2 p-6 transition-all ${
        selected
          ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-300'
          : tierColors[index] || tierColors[0]
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wide ${tierBadgeColors[index] || tierBadgeColors[0]}`}>
            {tierLabels[index] || `Option ${index + 1}`}
          </span>
        </div>
        <span className="text-2xl font-bold text-stone-900">${option.pricing.total}</span>
      </div>

      <h3 className="text-xl font-bold text-stone-900 mb-2">{option.name}</h3>
      <p className="text-stone-600 text-sm mb-4 leading-relaxed">{option.description}</p>

      {/* Dynamic details */}
      {option.details && Object.keys(option.details).length > 0 && (
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          {Object.entries(option.details).map(([key, value]) => (
            <div key={key}>
              <span className="text-stone-400 text-xs uppercase tracking-wide">
                {key.replace(/_/g, ' ')}
              </span>
              <p className="text-stone-700 font-medium">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pricing breakdown */}
      <div className="border-t border-stone-200 pt-3 mb-4">
        <h4 className="text-xs uppercase tracking-wide text-stone-400 mb-2">Pricing Breakdown</h4>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Base price</span>
            <span className="text-stone-800">${option.pricing.base_price}</span>
          </div>
          {option.pricing.upcharges?.map((upcharge, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-stone-600">{upcharge.item}</span>
              <span className="text-stone-800">+${upcharge.price}</span>
            </div>
          ))}
          {option.pricing.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-${option.pricing.discount}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-stone-900 border-t border-stone-200 pt-1">
            <span>Total</span>
            <span>${option.pricing.total}</span>
          </div>
        </div>
      </div>

      {/* Add-ons */}
      {option.suggested_add_ons && option.suggested_add_ons.length > 0 && (
        <div className="mb-4">
          <h4 className="text-xs uppercase tracking-wide text-stone-400 mb-2">Suggested Add-ons</h4>
          <div className="space-y-1 text-sm">
            {option.suggested_add_ons.map((addon, i) => (
              <div key={i} className="flex justify-between text-stone-600">
                <span>{addon.item}</span>
                <span>+${addon.price}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="text-xs text-stone-400 mb-4">
        Recommended lead time: {option.lead_time}
      </div>

      {showSelectButton && onSelect && (
        <button
          onClick={() => onSelect(index)}
          className={`w-full rounded-xl py-3 font-medium transition-all active:scale-[0.98] ${
            selected
              ? 'bg-pink-500 text-white'
              : 'bg-white border border-stone-300 text-stone-700 hover:border-pink-400 hover:text-pink-600'
          }`}
        >
          {selected ? 'Selected' : 'Choose This Option'}
        </button>
      )}
    </div>
  );
}
