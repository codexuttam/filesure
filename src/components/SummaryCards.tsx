import type { BatchSummary, FilterType } from '../types/identifier';

interface SummaryCardsProps {
  summary: BatchSummary;
  activeFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
}

export function SummaryCards({ summary, activeFilter, onSelectFilter }: SummaryCardsProps) {
  const cards: Array<{
    key: FilterType;
    label: string;
    value: number;
    accent: string;
    activeRing: string;
  }> = [
    {
      key: 'all',
      label: 'Total',
      value: summary.total,
      accent: 'text-[#17211E]',
      activeRing: 'border-[#123D32] bg-[#F4F7F5]',
    },
    {
      key: 'valid',
      label: 'Valid',
      value: summary.valid,
      accent: 'text-[#12684A]',
      activeRing: 'border-[#12684A] bg-[#E7F3EE]/60',
    },
    {
      key: 'invalid',
      label: 'Invalid',
      value: summary.invalid,
      accent: 'text-[#B42318]',
      activeRing: 'border-[#D92D20] bg-[#FEF3F2]',
    },
    {
      key: 'company',
      label: 'Companies',
      value: summary.companies,
      accent: 'text-[#123D32]',
      activeRing: 'border-[#123D32] bg-[#E7F3EE]/50',
    },
    {
      key: 'llp',
      label: 'LLPs',
      value: summary.llps,
      accent: 'text-[#1D5446]',
      activeRing: 'border-[#1D5446] bg-[#E7F3EE]/50',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
      {cards.map((card) => {
        const isActive = activeFilter === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter(isActive && card.key !== 'all' ? 'all' : card.key)}
            className={`rounded-xl border px-3.5 py-3 text-left transition-all focus:outline-none focus:ring-2 focus:ring-[#123D32]/20 ${
              isActive
                ? card.activeRing
                : 'border-[#E2E6DF] bg-[#FAFBF8] hover:border-[#CDD4CA] hover:bg-white'
            }`}
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#6C7873]">
              {card.label}
            </p>
            <p className={`mt-1 font-[DM_Sans,Inter,sans-serif] text-2xl font-semibold tabular-nums ${card.accent}`}>
              {card.value.toLocaleString()}
            </p>
          </button>
        );
      })}
    </div>
  );
}
