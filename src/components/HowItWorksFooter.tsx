import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Pause,
  Play,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';
import { FileSureLogo } from './FileSureLogo';

interface SegmentGuide {
  id: string;
  num: number;
  code: string;
  title: string;
  positions: string;
  summary: string;
  facts: string[];
  example: string;
}

const CIN_SEGMENTS: SegmentGuide[] = [
  {
    id: 'listing',
    num: 1,
    code: 'U',
    title: 'Listing status',
    positions: 'Position 1 · 1 char',
    summary: 'Indicates whether the company’s shares are publicly listed on a stock exchange.',
    facts: [
      'L = Listed company',
      'U = Unlisted company',
      'Any other character triggers a specific format error',
    ],
    example: 'U72900KA2021PTC148291 → Unlisted',
  },
  {
    id: 'industry',
    num: 2,
    code: '72900',
    title: 'Industry code (NIC)',
    positions: 'Positions 2–6 · 5 digits',
    summary: 'Represents the primary economic activity classification registered with MCA.',
    facts: [
      'Must contain strictly numeric digits (0–9)',
      'Follows National Industrial Classification',
      'Non-numeric characters are flagged immediately',
    ],
    example: '72900 → Computer & related activities',
  },
  {
    id: 'state',
    num: 3,
    code: 'KA',
    title: 'State / UT code',
    positions: 'Positions 7–8 · 2 letters',
    summary: 'Identifies the Indian state or union territory where the company is registered.',
    facts: [
      'Validated against 37 official MCA state/UT codes',
      'Examples: MH (Maharashtra), KA (Karnataka), DL (Delhi)',
      'Unknown codes produce a clear state-code error',
    ],
    example: 'KA → Karnataka',
  },
  {
    id: 'year',
    num: 4,
    code: '2021',
    title: 'Incorporation year',
    positions: 'Positions 9–12 · 4 digits',
    summary: 'The calendar year in which the company was formally incorporated.',
    facts: [
      'Must be a 4-digit numeric year',
      'Validated between 1850 and the current year',
      'Future or malformed years are rejected',
    ],
    example: '2021 → Incorporated in 2021',
  },
  {
    id: 'type',
    num: 5,
    code: 'PTC',
    title: 'Company type code',
    positions: 'Positions 13–15 · 3 letters',
    summary: 'Classifies ownership structure (Private, Public, Section 8, OPC, Government, etc.).',
    facts: [
      'Decodes 11 standard MCA codes (PTC, PLC, NPL, OPC…)',
      'Non-letter characters fail validation',
      'Unrecognised 3-letter codes stay Valid with a notice',
    ],
    example: 'PTC → Private Limited Company',
  },
  {
    id: 'roc',
    num: 6,
    code: '148291',
    title: 'ROC registration number',
    positions: 'Positions 16–21 · 6 digits',
    summary: 'Unique sequential registration number assigned by the Registrar of Companies.',
    facts: [
      'Strictly 6 numeric digits (0–9)',
      'Trailing letters or symbols are rejected',
      'Combined with the other 5 parts forms the 21-char CIN',
    ],
    example: '148291 → ROC sequence 148291',
  },
];

const LLPIN_SEGMENTS: SegmentGuide[] = [
  {
    id: 'prefix',
    num: 1,
    code: 'AAB',
    title: 'Alphabetical prefix',
    positions: 'Positions 1–3 · 3 letters',
    summary: 'Sequential 3-letter series assigned by the Registrar of Companies to LLPs.',
    facts: ['Must be 3 uppercase letters (A–Z)', 'Does not encode state or industry'],
    example: 'AAB-4821 → Prefix AAB',
  },
  {
    id: 'separator',
    num: 2,
    code: '-',
    title: 'Hyphen separator',
    positions: 'Position 4 · 1 char',
    summary: 'Standard delimiter separating the alphabetical prefix from the 4-digit sequence.',
    facts: ['Must be an ASCII hyphen (-)', 'Missing hyphens trigger a targeted suggestion'],
    example: 'AAB4821 → Suggests AAB-4821',
  },
  {
    id: 'sequence',
    num: 3,
    code: '4821',
    title: 'Numeric sequence',
    positions: 'Positions 5–8 · 4 digits',
    summary: 'Unique 4-digit serial number within the given alphabetical prefix series.',
    facts: [
      'Must be 4 numeric digits (0–9)',
      'State, year, and listing status are not encoded in LLPINs',
    ],
    example: '4821 → Sequence 4821',
  },
];

const AUTO_STEP_MS = 3600;

export function HowItWorksFooter() {
  const [mode, setMode] = useState<'cin' | 'llpin'>('cin');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const segments = mode === 'cin' ? CIN_SEGMENTS : LLPIN_SEGMENTS;
  const safeIndex = activeIndex % segments.length;
  const activeSegment = segments[safeIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % segments.length);
    }, AUTO_STEP_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying, segments.length]);

  function handleModeSwitch(next: 'cin' | 'llpin') {
    setMode(next);
    setActiveIndex(0);
  }

  function handleSelectSegment(idx: number) {
    setActiveIndex(idx);
    setIsPlaying(false);
  }

  return (
    <footer id="how-it-works" className="mt-14 border-t border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A6324]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#9E55A9] animate-pulse-ring" />
              How It Works
            </p>
            <h2 className="mt-2 font-[DM_Sans,Inter,sans-serif] text-2xl font-bold tracking-tight text-[#1D2433] sm:text-3xl">
              Every identifier tells a story.{' '}
              <span className="text-[#6B7280]">Click any segment to explore.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Play / Pause interactive tour */}
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause segment tour' : 'Play segment tour'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFC7E4] bg-[#F6EFF7] px-3 py-1.5 text-xs font-medium text-[#6E327B] transition-colors hover:bg-[#EFE2F1]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause tour' : 'Auto-play'}
            </button>

            <div
              role="tablist"
              aria-label="Identifier format guide"
              className="inline-flex w-fit rounded-lg border border-[#E5E7EB] bg-[#FAF9FB] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'cin'}
                onClick={() => handleModeSwitch('cin')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'cin'
                    ? 'bg-[#9E55A9] text-white shadow-xs'
                    : 'text-[#4B5565] hover:text-[#1D2433]'
                }`}
              >
                CIN (21 chars)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'llpin'}
                onClick={() => handleModeSwitch('llpin')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'llpin'
                    ? 'bg-[#9E55A9] text-white shadow-xs'
                    : 'text-[#4B5565] hover:text-[#1D2433]'
                }`}
              >
                LLPIN (8 chars)
              </button>
            </div>
          </div>
        </div>

        {/* Interactive full identifier ribbon */}
        <div className="mt-7 rounded-2xl border border-[#E5E7EB] bg-[#FAF9FB] p-4 sm:p-5">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
            Interactive {mode === 'cin' ? 'CIN' : 'LLPIN'} anatomy — tap a block to jump
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {segments.map((seg, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={`${mode}-${seg.id}`}
                  type="button"
                  onClick={() => handleSelectSegment(idx)}
                  className={`group relative overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 ${
                    selected
                      ? 'scale-[1.03] border-[#9E55A9] bg-white shadow-md shadow-[#9E55A9]/15'
                      : 'border-[#E5E7EB] bg-white/80 hover:border-[#DFC7E4] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                        selected
                          ? 'bg-[#9E55A9] text-white animate-pulse-ring'
                          : 'bg-[#F3E9F5] text-[#6E327B]'
                      }`}
                    >
                      {seg.num}
                    </span>
                    <span
                      className={`font-mono text-base font-bold tracking-wider sm:text-lg ${
                        selected ? 'text-[#9E55A9]' : 'text-[#1D2433]'
                      }`}
                    >
                      {seg.code}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] font-medium text-[#6B7280]">{seg.title}</p>

                  {selected && isPlaying && (
                    <span
                      key={`bar-${mode}-${safeIndex}`}
                      className="animate-progress-fill absolute bottom-0 left-0 h-0.5 w-full bg-[#9E55A9]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Explorer Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left selector list */}
          <div className="space-y-2 lg:col-span-4">
            {segments.map((seg, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => handleSelectSegment(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${
                    selected
                      ? 'translate-x-1 border-[#DFC7E4] bg-[#F6EFF7]/90 shadow-xs'
                      : 'border-[#E5E7EB] bg-white hover:border-[#DFC7E4] hover:bg-[#FAF9FB]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                        selected ? 'bg-[#9E55A9] text-white' : 'bg-[#F3E9F5] text-[#6E327B]'
                      }`}
                    >
                      {seg.num}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#1D2433]">{seg.title}</p>
                      <p className="text-[11px] text-[#6B7280]">{seg.positions}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-semibold text-[#6E327B] ring-1 ring-[#E5E7EB]">
                      {seg.code}
                    </code>
                    <ChevronRight
                      className={`h-3.5 w-3.5 transition-transform ${
                        selected ? 'translate-x-0.5 text-[#9E55A9]' : 'text-[#9CA3AF]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right animated detail panel */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-8">
            <div
              key={`${mode}-${activeSegment.id}`}
              className="animate-fade-slide-up rounded-2xl border border-[#E5E7EB] bg-[#FAF9FB] p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#9E55A9] text-xs font-bold text-white">
                  {activeSegment.num}
                </span>
                <span className="font-mono text-sm font-semibold text-[#9E55A9]">
                  {activeSegment.code}
                </span>
                <h3 className="font-[DM_Sans,Inter,sans-serif] text-xl font-bold text-[#1D2433]">
                  {activeSegment.title}
                </h3>
                <span className="rounded-full border border-[#DFC7E4] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#6E327B]">
                  {activeSegment.positions}
                </span>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#4B5565]">
                {activeSegment.summary}
              </p>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {activeSegment.facts.map((fact) => (
                  <li key={fact} className="flex items-start gap-2 text-sm text-[#1D2433]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9E55A9]" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Example
                </p>
                <code className="mt-1 block font-mono text-xs font-medium text-[#1D2433] sm:text-sm">
                  {activeSegment.example}
                </code>
              </div>
            </div>

            {/* Honest Validation vs Verification Callout */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#DFC7E4] bg-[#F6EFF7]/70 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#9E55A9]" />
                <div>
                  <h4 className="text-sm font-semibold text-[#1D2433]">
                    Format validation vs. MCA record verification
                  </h4>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#4B5565]">
                    All checks run 100% locally in your browser — your lists never leave your
                    device. A format-valid identifier does <strong>not</strong> confirm an entity is
                    registered, active, or compliant on MCA.
                  </p>
                </div>
              </div>
              <a
                href="https://www.filesure.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#9E55A9] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#874192]"
              >
                Visit FileSure
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E5E7EB] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <FileSureLogo heightClass="h-4" />
            <span>© {new Date().getFullYear()} FileSure. Free CIN &amp; LLPIN Checker.</span>
          </div>
          <p>Client-side validation only · Formula-safe exports · No data stored.</p>
        </div>
      </div>
    </footer>
  );
}
