'use client';

import type { ProposalOption } from '@/lib/db';
import ProposalCard from './ProposalCard';

interface ProposalListProps {
  options: ProposalOption[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  showSelectButton?: boolean;
}

export default function ProposalList({ options, selectedIndex, onSelect, showSelectButton = true }: ProposalListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {options.map((option, index) => (
        <div
          key={index}
          className="animate-fade-in-up"
          style={{ animationDelay: `${0.08 * index}s` }}
        >
          <ProposalCard
            option={option}
            index={index}
            onSelect={onSelect}
            selected={selectedIndex === index}
            showSelectButton={showSelectButton}
          />
        </div>
      ))}
    </div>
  );
}
