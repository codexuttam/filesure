import { ArrowDown } from 'lucide-react';
import { INPUT_LIMITS } from '../utils/parser';

interface HeroProps {
  onTrySample: () => void;
}

export function Hero({ onTrySample }: HeroProps) {
  return (
    <section className="border-b border-[#F1EFF4] bg-white">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-9 text-center sm:px-6 sm:pb-12 sm:pt-12 lg:px-8">
        {/* Segmented pill bar matching the FileSure reference */}
        <div
          className="mx-auto inline-flex flex-wrap items-center justify-center divide-x divide-[#E5E7EB] rounded-full border border-[#E5E7EB] bg-white px-2 py-1.5 text-xs shadow-[0_1px_2px_rgba(29,36,51,0.03)] sm:text-[13px]"
          aria-label="Tool highlights"
        >
          <span className="px-3 py-0.5 text-[#4B5565]">
            <strong className="font-semibold text-[#1D2433]">
              {INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH}
            </strong>{' '}
            per batch
          </span>
          <span className="px-3 py-0.5 text-[#4B5565]">
            <strong className="font-semibold text-[#1D2433]">Instant</strong> segment decoding
          </span>
          <span className="px-3 py-0.5 text-[#4B5565]">
            <strong className="font-semibold text-[#1D2433]">Sanitized</strong> CSV export
          </span>
        </div>

        {/* Warm bronze overline label */}
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A6324]">
          Free Tool · FileSure
        </p>

        {/* Main display heading with signature purple highlight */}
        <h1 className="mx-auto mt-3 max-w-3xl font-[DM_Sans,Inter,sans-serif] text-3xl font-bold leading-[1.12] tracking-tight text-[#1D2433] sm:text-5xl">
          CIN &amp; LLPIN Checker.{' '}
          <span className="text-[#9E55A9]">Validate &amp; decode instantly.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4B5565] sm:text-base">
          Check Indian Corporate Identification Numbers and LLPINs in bulk. Pinpoint exact
          format errors, inspect every encoded segment, and export clean reports — right in your
          browser.
        </p>

        {/* Dual CTAs matching FileSure reference */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onTrySample}
            className="inline-flex items-center gap-2 rounded-lg bg-[#9E55A9] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#874192]"
          >
            Try with sample data
            <ArrowDown className="h-4 w-4" />
          </button>
          <a
            href="#how-it-works"
            className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-medium text-[#1D2433] transition-colors hover:border-[#DFC7E4] hover:bg-[#FAF9FB]"
          >
            How it works
          </a>
        </div>
      </div>
    </section>
  );
}
