import { CheckCircle2, FileSpreadsheet, ShieldCheck, ArrowRight } from 'lucide-react';

interface EmptyResultsStateProps {
  onTrySample: () => void;
}

const PREVIEW_SEGMENTS = [
  { code: 'U', label: 'Listing', value: 'Unlisted' },
  { code: '72900', label: 'Industry', value: 'NIC Code' },
  { code: 'KA', label: 'State', value: 'Karnataka' },
  { code: '2021', label: 'Year', value: '2021' },
  { code: 'PTC', label: 'Type', value: 'Private Ltd.' },
  { code: '148291', label: 'ROC No.', value: '148291' },
];

export function EmptyResultsState({ onTrySample }: EmptyResultsStateProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E2E6DF] bg-white p-6 shadow-[0_1px_3px_rgba(18,61,50,0.04)] sm:p-8">
      <div>
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5DFD4] bg-[#E7F3EE] text-[#123D32]">
          <FileSpreadsheet className="h-5 w-5" />
        </div>

        <h2 className="mt-4 font-[DM_Sans,Inter,sans-serif] text-xl font-semibold text-[#17211E]">
          Decoded results appear here
        </h2>
        <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#4A5752]">
          Paste one or hundreds of CINs and LLPINs on the left to inspect format validity, exact
          segment errors, duplicate detection, and decoded corporate metadata.
        </p>

        {/* What the tool returns */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Format validation',
              desc: 'Pinpoints exact segment errors instead of generic messages.',
            },
            {
              icon: CheckCircle2,
              title: 'Metadata decoding',
              desc: 'Extracts state, year, listing status, NIC & entity type.',
            },
            {
              icon: FileSpreadsheet,
              title: 'Clean exports',
              desc: 'Copy TSV or download structured CSV in original order.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-xl border border-[#E8ECE6] bg-[#F9FAF7] p-3.5"
            >
              <Icon className="h-4 w-4 text-[#123D32]" />
              <p className="mt-2 text-xs font-semibold text-[#17211E]">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#6C7873]">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Example preview card */}
      <div className="mt-8 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6C7873] ring-1 ring-[#E2E6DF]">
              Example Preview
            </span>
            <code className="font-mono text-xs font-medium text-[#17211E] sm:text-sm">
              U72900KA2021PTC148291
            </code>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#C5DFD4] bg-[#E7F3EE] px-2.5 py-0.5 text-xs font-medium text-[#123D32]">
            <CheckCircle2 className="h-3 w-3" />
            Valid Company
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {PREVIEW_SEGMENTS.map((seg) => (
            <div
              key={seg.label}
              className="rounded-lg border border-[#E2E6DF] bg-white px-2.5 py-2"
            >
              <p className="font-mono text-xs font-semibold text-[#123D32]">{seg.code}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wide text-[#6C7873]">
                {seg.label}
              </p>
              <p className="truncate text-[11px] font-medium text-[#2F3B37]">{seg.value}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onTrySample}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#123D32] transition-colors hover:text-[#0E3128]"
        >
          Load 15 sample identifiers and run checker
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
