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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {options.map((option, index) => (
        <ProposalCard
          key={index}
          option={option}
          index={index}
          onSelect={onSelect}
          selected={selectedIndex === index}
          showSelectButton={showSelectButton}
        />
      ))}
    </div>
  );
}
