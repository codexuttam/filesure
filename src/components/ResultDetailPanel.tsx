import { CheckCircle2, Copy, Check, AlertCircle, AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import type { ParsedIdentifierResult } from '../types/identifier';

interface ResultDetailPanelProps {
  result: ParsedIdentifierResult;
}

export function ResultDetailPanel({ result }: ResultDetailPanelProps) {
  const isValid = result.status === 'valid';
  const [copiedId, setCopiedId] = useState(false);

  async function handleCopyIdentifier() {
    try {
      await navigator.clipboard.writeText(result.identifier);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1600);
    } catch {
      // Ignore if clipboard is blocked
    }
  }

  return (
    <div className="animate-fade-slide-up space-y-4 rounded-xl border border-[#E5E7EB] bg-[#FAF9FB] p-4">
      {/* Errors */}
      {result.errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-[#FEF3F2] p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B42318]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Format validation errors ({result.errors.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {result.errors.map((err, idx) => (
              <li key={`${err.code}-${idx}`} className="text-xs leading-relaxed text-[#7A271A]">
                <span className="font-semibold">{err.segment}:</span> {err.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {result.warnings.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-[#FFFAEB] p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B54708]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Classification notice
          </p>
          <ul className="mt-1.5 space-y-1">
            {result.warnings.map((warn, idx) => (
              <li key={`${warn.code}-${idx}`} className="text-xs leading-relaxed text-[#7A2E0E]">
                {warn.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CIN Detailed Breakdown */}
      {result.cin && (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4B5565]">
              CIN Segment Breakdown (21 characters)
            </h4>
            <div className="flex items-center gap-1.5">
              <code className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 font-mono text-xs text-[#1D2433]">
                {result.originalInput}
              </code>
              <button
                type="button"
                onClick={handleCopyIdentifier}
                aria-label={`Copy ${result.identifier}`}
                className="inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-[#6B7280] transition-colors hover:border-[#DFC7E4] hover:text-[#6E327B]"
              >
                {copiedId ? (
                  <>
                    <Check className="h-3 w-3 text-[#157347]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              {
                num: 1,
                code: result.cin.listingCode,
                label: 'Listing (1)',
                invalid: result.errors.some((e) => e.code === 'INVALID_LISTING_STATUS'),
              },
              {
                num: 2,
                code: result.cin.industryCode,
                label: 'Industry (5)',
                invalid: result.errors.some((e) => e.code === 'NON_NUMERIC_INDUSTRY_CODE'),
              },
              {
                num: 3,
                code: result.cin.stateCode,
                label: 'State (2)',
                invalid: result.errors.some((e) => e.code === 'INVALID_STATE_CODE'),
              },
              {
                num: 4,
                code: result.cin.incorporationYear,
                label: 'Year (4)',
                invalid: result.errors.some((e) => e.code === 'INVALID_INCORPORATION_YEAR'),
              },
              {
                num: 5,
                code: result.cin.companyTypeCode,
                label: 'Type (3)',
                invalid: result.errors.some((e) => e.code === 'INVALID_COMPANY_TYPE_FORMAT'),
                warning: result.warnings.some((w) => w.code === 'UNKNOWN_COMPANY_TYPE_CODE'),
              },
              {
                num: 6,
                code: result.cin.registrationNumber,
                label: 'ROC No. (6)',
                invalid: result.errors.some((e) => e.code === 'NON_NUMERIC_REGISTRATION_NUMBER'),
              },
            ].map((seg) => (
              <div
                key={seg.label}
                className={`rounded-lg border px-2.5 py-1.5 ${
                  seg.invalid
                    ? 'border-red-200 bg-red-50'
                    : seg.warning
                      ? 'border-amber-200 bg-amber-50'
                      : 'border-[#DFC7E4] bg-[#F6EFF7]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold text-white ${
                      seg.invalid
                        ? 'bg-[#B42318]'
                        : seg.warning
                          ? 'bg-[#B54708]'
                          : 'bg-[#9E55A9]'
                    }`}
                  >
                    {seg.num}
                  </span>
                  <span
                    className={`font-mono text-sm font-semibold ${
                      seg.invalid
                        ? 'text-[#B42318]'
                        : seg.warning
                          ? 'text-[#B54708]'
                          : 'text-[#6E327B]'
                    }`}
                  >
                    {seg.code}
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] font-medium text-[#6B7280]">{seg.label}</div>
              </div>
            ))}
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-[#E5E7EB] pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Original identifier" value={result.originalInput} mono />
            <DetailItem
              label="Format validation"
              value={isValid ? 'Valid CIN format' : 'Invalid CIN format'}
              tone={isValid ? 'success' : 'error'}
            />
            <DetailItem
              label="Listing status (L/U)"
              value={`${result.cin.listingCode} — ${result.cin.listingLabel}`}
            />
            <DetailItem
              label="Industry code (first 5 digits)"
              value={result.cin.industryCode}
              mono
            />
            <DetailItem
              label="State code"
              value={`${result.cin.stateCode} — ${result.cin.stateName}`}
            />
            <DetailItem label="Incorporation year" value={result.cin.incorporationYear} mono />
            <DetailItem
              label="Company type code"
              value={`${result.cin.companyTypeCode} — ${result.cin.companyTypeName}`}
            />
            <DetailItem
              label="ROC registration number (last 6)"
              value={result.cin.registrationNumber}
              mono
            />
            {result.isDuplicate && (
              <DetailItem
                label="Duplicate occurrence"
                value={`Entry ${result.occurrence} of ${result.duplicateCount} in input`}
              />
            )}
          </dl>
        </div>
      )}

      {/* LLPIN Detailed Breakdown */}
      {result.llpin && (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4B5565]">
              LLPIN Component Breakdown (8 characters)
            </h4>
            <div className="flex items-center gap-1.5">
              <code className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 font-mono text-xs text-[#1D2433]">
                {result.originalInput}
              </code>
              <button
                type="button"
                onClick={handleCopyIdentifier}
                aria-label={`Copy ${result.identifier}`}
                className="inline-flex items-center gap-1 rounded border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-[#6B7280] transition-colors hover:border-[#DFC7E4] hover:text-[#6E327B]"
              >
                {copiedId ? (
                  <>
                    <Check className="h-3 w-3 text-[#157347]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              { num: 1, code: result.llpin.prefix, label: 'Prefix (3 letters)' },
              { num: 2, code: result.llpin.separator, label: 'Separator' },
              { num: 3, code: result.llpin.sequenceNumber, label: 'Sequence (4 digits)' },
            ].map((seg) => (
              <div
                key={seg.label}
                className="rounded-lg border border-[#DFC7E4] bg-[#F6EFF7] px-3 py-1.5"
              >
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#9E55A9] text-[10px] font-semibold text-white">
                    {seg.num}
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#6E327B]">{seg.code}</span>
                </div>
                <div className="mt-0.5 text-[10px] font-medium text-[#6B7280]">{seg.label}</div>
              </div>
            ))}
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-[#E5E7EB] pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Original identifier" value={result.originalInput} mono />
            <DetailItem label="Entity type" value="LLP" />
            <DetailItem label="Format validation" value="Valid LLPIN format" tone="success" />
            <DetailItem label="State" value="Not encoded" />
            <DetailItem label="Incorporation year" value="Not encoded" />
            <DetailItem label="Listing" value="Not applicable" />
            <DetailItem label="Company type" value="Limited Liability Partnership" />
            {result.isDuplicate && (
              <DetailItem
                label="Duplicate occurrence"
                value={`Entry ${result.occurrence} of ${result.duplicateCount} in input`}
              />
            )}
          </dl>
        </div>
      )}

      {/* Fallback detail for malformed non-CIN inputs */}
      {!result.cin && !result.llpin && (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-xs sm:grid-cols-2">
          <DetailItem label="Original identifier" value={result.originalInput} mono />
          <DetailItem label="Normalized length" value={`${result.identifier.length} characters`} />
          <DetailItem label="Format validation" value="Invalid format" tone="error" />
          <DetailItem label="Expected format" value="21-char CIN or 8-char LLPIN (AAA-1234)" />
        </dl>
      )}
    </div>
  );
}

function DetailItem({
  label,
  value,
  mono,
  tone,
}: {
  label: string;
  value: string;
  mono?: boolean;
  tone?: 'success' | 'error';
}) {
  return (
    <div>
      <dt className="text-[11px] font-medium text-[#6B7280]">{label}</dt>
      <dd
        className={`mt-0.5 flex items-center gap-1 font-medium ${
          mono ? 'font-mono' : ''
        } ${
          tone === 'success'
            ? 'text-[#157347]'
            : tone === 'error'
              ? 'text-[#B42318]'
              : 'text-[#1D2433]'
        }`}
      >
        {tone === 'success' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
        {tone === 'error' && <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
        <span className="break-all">{value}</span>
      </dd>
    </div>
  );
}
