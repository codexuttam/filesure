import { type KeyboardEvent, type RefObject } from 'react';
import {
  ClipboardPaste,
  Sparkles,
  Trash2,
  SearchCheck,
  Info,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { InputLimitError } from '../types/identifier';
import { INPUT_LIMITS } from '../utils/parser';

interface InputCardProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  count: number;
  pasteError: string | null;
  limitError: InputLimitError | null;
  isChecking: boolean;
  onChange: (next: string) => void;
  onPaste: () => void;
  onUseSample: () => void;
  onClear: () => void;
  onSubmit: () => void;
}

export function InputCard({
  textareaRef,
  value,
  count,
  pasteError,
  limitError,
  isChecking,
  onChange,
  onPaste,
  onUseSample,
  onClear,
  onSubmit,
}: InputCardProps) {
  const isOverLimit = Boolean(limitError);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (count > 0 && !isOverLimit) onSubmit();
    }
  }

  return (
    <div className="flex flex-col rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_3px_rgba(29,36,51,0.04)] sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-[DM_Sans,Inter,sans-serif] text-lg font-semibold text-[#1D2433]">
            Enter CINs / LLPINs
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            One identifier per line (up to {INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH} per batch).
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums ${
            count > INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH
              ? 'border-red-200 bg-[#FEF3F2] text-[#B42318]'
              : 'border-[#DFC7E4] bg-[#F6EFF7] text-[#6E327B]'
          }`}
          aria-live="polite"
        >
          {count}/{INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH}
        </span>
      </div>

      {/* Action toolbar */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPaste}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9FB] px-3 py-1.5 text-xs font-medium text-[#1D2433] transition-colors hover:border-[#DFC7E4] hover:bg-[#F6EFF7]"
        >
          <ClipboardPaste className="h-3.5 w-3.5 text-[#9E55A9]" />
          Paste
        </button>
        <button
          type="button"
          onClick={onUseSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9FB] px-3 py-1.5 text-xs font-medium text-[#1D2433] transition-colors hover:border-[#DFC7E4] hover:bg-[#F6EFF7]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#9E55A9]" />
          Sample data
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={!value}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#6B7280] transition-colors hover:border-[#DFC7E4] hover:text-[#1D2433] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {pasteError && (
        <p
          role="status"
          className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800"
        >
          {pasteError}
        </p>
      )}

      {limitError && (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-lg border border-red-200 bg-[#FEF3F2] px-3 py-2.5 text-xs leading-relaxed text-[#7A271A]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B42318]" />
          <p>{limitError.message}</p>
        </div>
      )}

      {/* Multiline textarea (never silently truncates) */}
      <div className="mt-3 flex-1">
        <label htmlFor="identifier-input" className="sr-only">
          CINs and LLPINs (one per line)
        </label>
        <textarea
          ref={textareaRef}
          id="identifier-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={12}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          aria-invalid={isOverLimit}
          placeholder={`U72900KA2021PTC148291\nL17110MH1973PLC019786\nAAB-4821\nU85110DL2019NPL349812`}
          className={`thin-scroll h-72 w-full resize-y rounded-xl border p-3.5 font-mono text-[13px] leading-6 text-[#1D2433] placeholder-[#9CA3AF] transition-colors focus:bg-white focus:outline-none focus:ring-3 lg:h-[360px] ${
            isOverLimit
              ? 'border-red-300 bg-[#FFFAFA] focus:border-red-500 focus:ring-red-500/10'
              : 'border-[#E5E7EB] bg-[#FAF9FB] focus:border-[#9E55A9] focus:ring-[#9E55A9]/15'
          }`}
        />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6B7280] tabular-nums">
          <span>Max line length: {INPUT_LIMITS.MAX_LINE_LENGTH} chars</span>
          <span
            className={
              value.length > INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS ? 'font-medium text-[#B42318]' : ''
            }
          >
            {value.length.toLocaleString()} / {INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS.toLocaleString()}{' '}
            chars
          </span>
        </div>
      </div>

      {/* Primary CTA */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={count === 0 || isOverLimit || isChecking}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#9E55A9] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#874192] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isChecking ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking…
          </>
        ) : (
          <>
            <SearchCheck className="h-4 w-4" />
            Check &amp; Decode
            <span className="ml-1 hidden rounded border border-white/25 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-normal text-white/95 sm:inline">
              Ctrl / ⌘ + Enter
            </span>
          </>
        )}
      </button>

      {/* Honest disclaimer */}
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#ECE7F0] bg-[#FAF9FB] px-3.5 py-2.5 text-xs leading-relaxed text-[#4B5565]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E55A9]" />
        <p>
          This tool validates identifier formats and decodes encoded information. It does not verify
          MCA registration.
        </p>
      </div>
    </div>
  );
}
