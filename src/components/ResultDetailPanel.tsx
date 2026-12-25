import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ParsedIdentifierResult } from '../types/identifier';

interface ResultDetailPanelProps {
  result: ParsedIdentifierResult;
}

export function ResultDetailPanel({ result }: ResultDetailPanelProps) {
  const isValid = result.status === 'valid';

  return (
    <div className="space-y-4 rounded-xl border border-[#E2E6DF] bg-[#F9FAF7] p-4">
      {/* Errors & Warnings */}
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
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4A5752]">
              CIN Segment Breakdown (21 characters)
            </h4>
            <code className="rounded border border-[#E2E6DF] bg-white px-2 py-0.5 font-mono text-xs text-[#17211E]">
              {result.originalInput}
            </code>
          </div>

          {/* Visual 21-char segment strip */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              { code: result.cin.listingCode, label: 'Listing (1)', invalid: result.errors.some((e) => e.code === 'INVALID_LISTING_STATUS') },
              { code: result.cin.industryCode, label: 'Industry (5)', invalid: result.errors.some((e) => e.code === 'NON_NUMERIC_INDUSTRY_CODE') },
              { code: result.cin.stateCode, label: 'State (2)', invalid: result.errors.some((e) => e.code === 'INVALID_STATE_CODE') },
              { code: result.cin.incorporationYear, label: 'Year (4)', invalid: result.errors.some((e) => e.code === 'INVALID_INCORPORATION_YEAR') },
              {
                code: result.cin.companyTypeCode,
                label: 'Type (3)',
                invalid: result.errors.some((e) => e.code === 'INVALID_COMPANY_TYPE_FORMAT'),
                warning: result.warnings.some((w) => w.code === 'UNKNOWN_COMPANY_TYPE_CODE'),
              },
              { code: result.cin.registrationNumber, label: 'ROC No. (6)', invalid: result.errors.some((e) => e.code === 'NON_NUMERIC_REGISTRATION_NUMBER') },
            ].map((seg) => (
              <div
                key={seg.label}
                className={`rounded-lg border px-2.5 py-1.5 ${
                  seg.invalid
                    ? 'border-red-200 bg-red-50'
                    : seg.warning
                      ? 'border-amber-200 bg-amber-50'
                      : 'border-[#C5DFD4] bg-[#E7F3EE]/60'
                }`}
              >
                <div
                  className={`font-mono text-sm font-semibold ${
                    seg.invalid
                      ? 'text-[#B42318]'
                      : seg.warning
                        ? 'text-[#B54708]'
                        : 'text-[#123D32]'
                  }`}
                >
                  {seg.code}
                </div>
                <div className="text-[10px] font-medium text-[#6C7873]">{seg.label}</div>
              </div>
            ))}
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-[#E2E6DF] pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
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
            <DetailItem
              label="Incorporation year"
              value={result.cin.incorporationYear}
              mono
            />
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
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4A5752]">
              LLPIN Component Breakdown (8 characters)
            </h4>
            <code className="rounded border border-[#E2E6DF] bg-white px-2 py-0.5 font-mono text-xs text-[#17211E]">
              {result.originalInput}
            </code>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              { code: result.llpin.prefix, label: 'Prefix (3 letters)' },
              { code: result.llpin.separator, label: 'Separator' },
              { code: result.llpin.sequenceNumber, label: 'Sequence (4 digits)' },
            ].map((seg) => (
              <div
                key={seg.label}
                className="rounded-lg border border-[#C5DFD4] bg-[#E7F3EE]/60 px-3 py-1.5"
              >
                <div className="font-mono text-sm font-semibold text-[#123D32]">{seg.code}</div>
                <div className="text-[10px] font-medium text-[#6C7873]">{seg.label}</div>
              </div>
            ))}
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-[#E2E6DF] pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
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
      <dt className="text-[11px] font-medium text-[#6C7873]">{label}</dt>
      <dd
        className={`mt-0.5 flex items-center gap-1 font-medium ${
          mono ? 'font-mono' : ''
        } ${
          tone === 'success'
            ? 'text-[#12684A]'
            : tone === 'error'
              ? 'text-[#B42318]'
              : 'text-[#17211E]'
        }`}
      >
        {tone === 'success' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
        {tone === 'error' && <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
        <span className="break-all">{value}</span>
      </dd>
    </div>
  );
}
