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
    activeClass: string;
  }> = [
    {
      key: 'all',
      label: 'Total',
      value: summary.total,
      accent: 'text-[#1D2433]',
      activeClass: 'border-[#9E55A9] bg-[#F6EFF7]',
    },
    {
      key: 'valid',
      label: 'Valid',
      value: summary.valid,
      accent: 'text-[#157347]',
      activeClass: 'border-[#157347] bg-[#ECFDF3]',
    },
    {
      key: 'invalid',
      label: 'Invalid',
      value: summary.invalid,
      accent: 'text-[#B42318]',
      activeClass: 'border-[#D92D20] bg-[#FEF3F2]',
    },
    {
      key: 'company',
      label: 'Companies',
      value: summary.companies,
      accent: 'text-[#6E327B]',
      activeClass: 'border-[#9E55A9] bg-[#F6EFF7]',
    },
    {
      key: 'llp',
      label: 'LLPs',
      value: summary.llps,
      accent: 'text-[#9E55A9]',
      activeClass: 'border-[#9E55A9] bg-[#F6EFF7]',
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
            aria-pressed={isActive}
            onClick={() => onSelectFilter(isActive && card.key !== 'all' ? 'all' : card.key)}
            className={`rounded-xl border px-3.5 py-3 text-left transition-all ${
              isActive
                ? card.activeClass
                : 'border-[#E5E7EB] bg-[#FAF9FB] hover:border-[#DFC7E4] hover:bg-white'
            }`}
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
              {card.label}
            </p>
            <p
              className={`mt-1 font-[DM_Sans,Inter,sans-serif] text-2xl font-semibold tabular-nums ${card.accent}`}
            >
              {card.value.toLocaleString()}
            </p>
          </button>
        );
      })}
    </div>
  );
}
