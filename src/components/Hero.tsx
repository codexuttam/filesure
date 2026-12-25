import { Layers, Zap, Download, ChevronRight } from 'lucide-react';

const INDICATORS = [
  { label: 'Bulk validation', icon: Layers },
  { label: 'Instant decoding', icon: Zap },
  { label: 'Export results', icon: Download },
];

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs font-medium text-[#6C7873]">
        <a
          href="https://www.filesure.in/"
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-[#123D32]"
        >
          Tools
        </a>
        <ChevronRight className="h-3.5 w-3.5 text-[#9AA49F]" />
        <span className="text-[#123D32]">CIN &amp; LLPIN Checker</span>
      </nav>

      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h1 className="font-[DM_Sans,Inter,sans-serif] text-3xl font-semibold tracking-tight text-[#17211E] sm:text-4xl">
            CIN &amp; LLPIN Checker
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#4A5752] sm:text-base">
            Validate Indian Corporate Identification Numbers (CINs) and Limited Liability
            Partnership Identification Numbers (LLPINs) in bulk. Instantly decode listing status,
            state, incorporation year, and entity classification.
          </p>
        </div>

        {/* Three compact feature indicators */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {INDICATORS.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE3DA] bg-white px-3 py-1.5 text-xs font-medium text-[#2F3B37] shadow-[0_1px_2px_rgba(18,61,50,0.03)]"
            >
              <Icon className="h-3.5 w-3.5 text-[#123D32]" />
              {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
