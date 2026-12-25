import { CheckCircle2, FileSpreadsheet, ShieldCheck, ArrowRight } from 'lucide-react';

interface EmptyResultsStateProps {
  onTrySample: () => void;
}

const PREVIEW_SEGMENTS = [
  { num: 1, code: 'U', label: 'Listing', value: 'Unlisted' },
  { num: 2, code: '72900', label: 'Industry', value: 'NIC Code' },
  { num: 3, code: 'KA', label: 'State', value: 'Karnataka' },
  { num: 4, code: '2021', label: 'Year', value: '2021' },
  { num: 5, code: 'PTC', label: 'Type', value: 'Private Ltd.' },
  { num: 6, code: '148291', label: 'ROC No.', value: '148291' },
];

export function EmptyResultsState({ onTrySample }: EmptyResultsStateProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_3px_rgba(29,36,51,0.04)] sm:p-8">
      <div>
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFC7E4] bg-[#F6EFF7] text-[#9E55A9]">
          <FileSpreadsheet className="h-5 w-5" />
        </div>

        <h2 className="mt-4 font-[DM_Sans,Inter,sans-serif] text-xl font-semibold text-[#1D2433]">
          Decoded results appear here
        </h2>
        <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#4B5565]">
          Paste CINs and LLPINs on the left to inspect format validity, exact segment errors,
          duplicate tracking, and decoded corporate metadata.
        </p>

        {/* Three clean highlights */}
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
              title: 'Sanitized exports',
              desc: 'Copy TSV or download formula-safe CSV in original order.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-[#E5E7EB] bg-[#FAF9FB] p-3.5">
              <Icon className="h-4 w-4 text-[#9E55A9]" />
              <p className="mt-2 text-xs font-semibold text-[#1D2433]">{title}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Example preview matching FileSure numbered-badge overview */}
      <div className="mt-8 rounded-xl border border-[#E5E7EB] bg-[#FAF9FB] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-[#DFC7E4] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E327B]">
              Example Preview
            </span>
            <code className="font-mono text-xs font-medium text-[#1D2433] sm:text-sm">
              U72900KA2021PTC148291
            </code>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#DFC7E4] bg-[#F6EFF7] px-2.5 py-0.5 text-xs font-medium text-[#6E327B]">
            <CheckCircle2 className="h-3 w-3 text-[#9E55A9]" />
            Valid Company
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {PREVIEW_SEGMENTS.map((seg) => (
            <div
              key={seg.label}
              className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="font-mono text-xs font-semibold text-[#6E327B]">{seg.code}</p>
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#9E55A9] text-[10px] font-semibold text-white">
                  {seg.num}
                </span>
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-wide text-[#6B7280]">{seg.label}</p>
              <p className="truncate text-[11px] font-medium text-[#1D2433]">{seg.value}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onTrySample}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E55A9] transition-colors hover:text-[#6E327B]"
        >
          Load 15 sample identifiers and run checker
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
