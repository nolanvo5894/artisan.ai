'use client';

import type { ProposalOption } from '@/lib/db';

interface ProposalCardProps {
  option: ProposalOption;
  index: number;
  onSelect?: (index: number) => void;
  selected?: boolean;
  showSelectButton?: boolean;
}

const tierLabels = ['Essential', 'Signature', 'Prestige'];
const tierAccents = [
  { badge: 'bg-warm-border text-clay', ring: 'border-warm-border', selectedRing: 'border-accent ring-accent/10' },
  { badge: 'bg-accent/10 text-accent', ring: 'border-warm-border', selectedRing: 'border-accent ring-accent/10' },
  { badge: 'bg-gilt/10 text-gilt', ring: 'border-warm-border', selectedRing: 'border-accent ring-accent/10' },
];

export default function ProposalCard({ option, index, onSelect, selected, showSelectButton = true }: ProposalCardProps) {
  const tier = tierAccents[index] || tierAccents[0];

  return (
    <div
      className={`bg-paper rounded-2xl border transition-all duration-300 overflow-hidden ${
        selected
          ? `${tier.selectedRing} ring-2`
          : `${tier.ring} hover:-translate-y-1`
      }`}
      style={{ boxShadow: selected ? '0 8px 24px rgba(191,77,48,0.08)' : '0 1px 3px rgba(30,26,22,0.04)' }}
    >
      {/* Image */}
      {option.image_url && (
        <div className="relative overflow-hidden">
          <img
            src={option.image_url}
            alt={option.name}
            className="w-full h-44 object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      )}

      <div className="p-6">
        {/* Tier + Price */}
        <div className="flex items-start justify-between mb-4">
          <span className={`inline-block rounded-full px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tier.badge}`}>
            {tierLabels[index] || `Option ${index + 1}`}
          </span>
          <span className="font-heading text-2xl text-foreground">${option.pricing.total}</span>
        </div>

        {/* Name + description */}
        <h3 className="font-heading text-lg text-foreground mb-1.5">{option.name}</h3>
        <p className="text-clay text-[13px] leading-relaxed mb-5">{option.description}</p>

        {/* Details */}
        {option.details && Object.keys(option.details).length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-5">
            {Object.entries(option.details).map(([key, value]) => (
              <div key={key}>
                <span className="text-ash text-[10px] uppercase tracking-wider block mb-0.5">
                  {key.replace(/_/g, ' ')}
                </span>
                <p className="text-foreground text-[13px] font-medium">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pricing breakdown */}
        <div className="border-t border-warm-border pt-4 mb-4">
          <h4 className="text-[10px] uppercase tracking-wider text-ash mb-2.5">Pricing</h4>
          <div className="space-y-1.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-clay">Base price</span>
              <span className="text-foreground">${option.pricing.base_price}</span>
            </div>
            {option.pricing.upcharges?.map((upcharge, i) => (
              <div key={i} className="flex justify-between">
                <span className="text-clay">{upcharge.item}</span>
                <span className="text-foreground">+${upcharge.price}</span>
              </div>
            ))}
            {option.pricing.discount > 0 && (
              <div className="flex justify-between text-olive">
                <span>Discount</span>
                <span>-${option.pricing.discount}</span>
              </div>
            )}
            <div className="flex justify-between font-medium text-foreground border-t border-warm-border pt-1.5 mt-1.5">
              <span>Total</span>
              <span className="font-heading text-base">${option.pricing.total}</span>
            </div>
          </div>
        </div>

        {/* Add-ons */}
        {option.suggested_add_ons && option.suggested_add_ons.length > 0 && (
          <div className="mb-4">
            <h4 className="text-[10px] uppercase tracking-wider text-ash mb-2">Add-ons</h4>
            <div className="space-y-1 text-[13px]">
              {option.suggested_add_ons.map((addon, i) => (
                <div key={i} className="flex justify-between text-clay">
                  <span>{addon.item}</span>
                  <span>+${addon.price}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-[11px] text-ash mb-5">
          Lead time: {option.lead_time}
        </p>

        {showSelectButton && onSelect && (
          <button
            onClick={() => onSelect(index)}
            className={`w-full rounded-xl py-3 text-[13px] font-medium transition-all duration-200 active:scale-[0.98] ${
              selected
                ? 'bg-accent text-white'
                : 'bg-cream border border-warm-border text-foreground hover:border-accent/30 hover:text-accent'
            }`}
          >
            {selected ? 'Selected' : 'Choose This Option'}
          </button>
        )}
      </div>
    </div>
  );
}
