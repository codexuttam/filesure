import { Fragment, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Search,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';
import type {
  BatchSummary,
  FilterType,
  ParsedIdentifierResult,
} from '../types/identifier';
import { downloadCsv, resultsToCsv, resultsToTsv } from '../utils/csv';
import { SummaryCards } from './SummaryCards';
import { ResultDetailPanel } from './ResultDetailPanel';

interface ResultsCardProps {
  results: ParsedIdentifierResult[];
  summary: BatchSummary;
}

const PAGE_SIZE = 50;

export function ResultsCard({ results, summary }: ResultsCardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState(1);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return results.filter((r) => {
      if (filter === 'valid' && r.status !== 'valid') return false;
      if (filter === 'invalid' && r.status !== 'invalid') return false;
      if (filter === 'company' && r.entityType !== 'Company') return false;
      if (filter === 'llp' && r.entityType !== 'LLP') return false;
      if (filter === 'warning' && r.warnings.length === 0) return false;
      if (filter === 'duplicate' && !r.isDuplicate) return false;

      if (!q) return true;

      return (
        r.identifier.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q) ||
        r.companyType.toLowerCase().includes(q) ||
        r.incorporationYear.toLowerCase().includes(q) ||
        r.entityType.toLowerCase().includes(q) ||
        r.errors.some((e) => e.message.toLowerCase().includes(q)) ||
        r.warnings.some((w) => w.message.toLowerCase().includes(q))
      );
    });
  }, [results, searchQuery, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleResults = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredResults.slice(start, start + PAGE_SIZE);
  }, [filteredResults, safePage]);

  function handleFilterChange(next: FilterType) {
    setFilter(next);
    setPage(1);
  }

  function handleSearchChange(next: string) {
    setSearchQuery(next);
    setPage(1);
  }

  function toggleRow(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function handleCopy() {
    const target = filteredResults.length > 0 ? filteredResults : results;
    const tsv = resultsToTsv(target);
    try {
      await navigator.clipboard.writeText(tsv);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = tsv;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleExportCsv() {
    const target = filteredResults.length > 0 ? filteredResults : results;
    const csv = resultsToCsv(target);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(csv, `filesure-cin-llpin-results-${stamp}.csv`);
  }

  return (
    <div className="flex min-w-0 flex-col rounded-2xl border border-[#E2E6DF] bg-white p-5 shadow-[0_1px_3px_rgba(18,61,50,0.04)] sm:p-6">
      {/* Card Header + Export actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[DM_Sans,Inter,sans-serif] text-lg font-semibold text-[#17211E]">
            Validation Results
          </h2>
          <p className="mt-0.5 text-xs text-[#6C7873]">
            Click any row to inspect the full segment breakdown. Original order &amp; duplicates
            are preserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6DF] bg-white px-3 py-1.5 text-xs font-medium text-[#2F3B37] transition-colors hover:border-[#CDD4CA] hover:bg-[#F7F8F5]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#12684A]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#123D32]" />
                Copy results
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#123D32] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0E3128]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary KPI cards */}
      <div className="mt-4">
        <SummaryCards
          summary={summary}
          activeFilter={filter}
          onSelectFilter={handleFilterChange}
        />
      </div>

      {/* Search & Secondary Filter Bar */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C7873]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search identifier, state, year, error…"
            className="w-full rounded-lg border border-[#DCE1D9] bg-[#FBFCFA] py-1.5 pl-8 pr-8 text-xs text-[#17211E] placeholder-[#9BA5A0] transition-colors focus:border-[#123D32] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#123D32]/10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6C7873] hover:text-[#17211E]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all' as FilterType, label: 'All' },
            { key: 'valid' as FilterType, label: 'Valid' },
            { key: 'invalid' as FilterType, label: 'Invalid' },
            ...(summary.warnings > 0
              ? [{ key: 'warning' as FilterType, label: `Notices (${summary.warnings})` }]
              : []),
            ...(summary.duplicates > 0
              ? [{ key: 'duplicate' as FilterType, label: `Duplicates (${summary.duplicates})` }]
              : []),
          ].map((pill) => {
            const active = filter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => handleFilterChange(pill.key)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#123D32] bg-[#123D32] text-white'
                    : 'border-[#E2E6DF] bg-[#F7F8F5] text-[#4A5752] hover:border-[#CDD4CA]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Display */}
      {filteredResults.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#DCE1D9] bg-[#FAFBF8] px-4 py-10 text-center">
          <p className="text-sm font-medium text-[#17211E]">No matching results</p>
          <p className="mt-1 text-xs text-[#6C7873]">
            Try clearing your search query or switching the active filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
              setPage(1);
            }}
            className="mt-3 rounded-lg border border-[#E2E6DF] bg-white px-3 py-1.5 text-xs font-medium text-[#123D32] hover:bg-[#F7F8F5]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="thin-scroll mt-4 hidden overflow-x-auto rounded-xl border border-[#E2E6DF] md:block">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E6DF] bg-[#F7F8F5] text-[11px] font-semibold uppercase tracking-wider text-[#6C7873]">
                  <th className="py-2.5 pl-4 pr-3">Identifier</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Entity</th>
                  <th className="px-3 py-2.5">Listed</th>
                  <th className="px-3 py-2.5">State</th>
                  <th className="px-3 py-2.5">Year</th>
                  <th className="px-3 py-2.5">Company Type</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0EB]">
                {visibleResults.map((row) => {
                  const isExpanded = expandedIds.has(row.id);
                  return (
                    <Fragment key={row.id}>
                      <tr
                        onClick={() => toggleRow(row.id)}
                        className={`cursor-pointer transition-colors ${
                          isExpanded ? 'bg-[#F4F8F6]' : 'bg-white hover:bg-[#FAFBF8]'
                        }`}
                      >
                        <td className="py-3 pl-4 pr-3 align-top">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[11px] text-[#9AA49F] tabular-nums">
                                #{row.rowNumber}
                              </span>
                              <code className="font-mono text-xs font-medium text-[#17211E]">
                                {row.identifier}
                              </code>
                            </div>
                            {row.isDuplicate && (
                              <span className="inline-flex w-fit items-center rounded bg-[#F1F3EE] px-1.5 py-0.5 text-[10px] font-medium text-[#4A5752]">
                                Duplicate {row.occurrence}/{row.duplicateCount}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <StatusBadge result={row} />
                        </td>
                        <td className="px-3 py-3 align-top font-medium text-[#2F3B37]">
                          {row.entityType}
                        </td>
                        <td className="px-3 py-3 align-top text-[#4A5752]">{row.listedStatus}</td>
                        <td className="px-3 py-3 align-top text-[#4A5752]">{row.state}</td>
                        <td className="px-3 py-3 align-top font-mono text-[#4A5752] tabular-nums">
                          {row.incorporationYear}
                        </td>
                        <td className="max-w-[190px] px-3 py-3 align-top text-[#4A5752]">
                          <span className="block truncate" title={row.companyType}>
                            {row.companyType}
                          </span>
                          {row.errors.length > 0 && (
                            <span
                              className="mt-0.5 block truncate text-[11px] text-[#B42318]"
                              title={row.errors[0].message}
                            >
                              {row.errors[0].segment}: {row.errors[0].code.replace(/_/g, ' ').toLowerCase()}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pl-3 pr-4 text-right align-top">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleRow(row.id);
                            }}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 rounded-md border border-[#E2E6DF] bg-white px-2 py-1 text-[11px] font-medium text-[#123D32] hover:bg-[#E7F3EE]"
                          >
                            {isExpanded ? 'Hide' : 'View'}
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-[#F9FAF7]">
                          <td colSpan={8} className="p-3 sm:p-4">
                            <ResultDetailPanel result={row} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card-Based View (No horizontal overflow) */}
          <div className="mt-4 space-y-2.5 md:hidden">
            {visibleResults.map((row) => {
              const isExpanded = expandedIds.has(row.id);
              return (
                <div
                  key={row.id}
                  className="overflow-hidden rounded-xl border border-[#E2E6DF] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => toggleRow(row.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full flex-col gap-2 p-3.5 text-left"
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] text-[#9AA49F]">
                            #{row.rowNumber}
                          </span>
                          <code className="break-all font-mono text-xs font-semibold text-[#17211E]">
                            {row.identifier}
                          </code>
                        </div>
                        {row.isDuplicate && (
                          <span className="mt-1 inline-flex rounded bg-[#F1F3EE] px-1.5 py-0.5 text-[10px] font-medium text-[#4A5752]">
                            Duplicate {row.occurrence}/{row.duplicateCount}
                          </span>
                        )}
                      </div>
                      <StatusBadge result={row} />
                    </div>

                    <div className="grid w-full grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#F1F3EE] pt-2 text-[11px]">
                      <div>
                        <span className="text-[#6C7873]">Entity: </span>
                        <span className="font-medium text-[#17211E]">{row.entityType}</span>
                      </div>
                      <div>
                        <span className="text-[#6C7873]">Year: </span>
                        <span className="font-mono text-[#17211E]">{row.incorporationYear}</span>
                      </div>
                      <div className="col-span-2 truncate">
                        <span className="text-[#6C7873]">State: </span>
                        <span className="text-[#17211E]">{row.state}</span>
                      </div>
                      <div className="col-span-2 truncate">
                        <span className="text-[#6C7873]">Type: </span>
                        <span className="text-[#17211E]">{row.companyType}</span>
                      </div>
                    </div>

                    {row.errors.length > 0 && (
                      <p className="w-full text-[11px] leading-snug text-[#B42318]">
                        {row.errors[0].message}
                      </p>
                    )}

                    <div className="flex w-full items-center justify-end gap-1 text-[11px] font-medium text-[#123D32]">
                      {isExpanded ? 'Hide breakdown' : 'View breakdown'}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[#E2E6DF] bg-[#F9FAF7] p-3">
                      <ResultDetailPanel result={row} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination (keeps large batches fast and responsive) */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6C7873]">
            <span>
              Showing{' '}
              <strong className="font-medium text-[#17211E] tabular-nums">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredResults.length)}
              </strong>{' '}
              of{' '}
              <strong className="font-medium text-[#17211E] tabular-nums">
                {filteredResults.length.toLocaleString()}
              </strong>{' '}
              results
            </span>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E6DF] bg-white px-2.5 py-1 text-xs font-medium text-[#17211E] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="px-2 tabular-nums">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2E6DF] bg-white px-2.5 py-1 text-xs font-medium text-[#17211E] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StatusBadge({ result }: { result: ParsedIdentifierResult }) {
  if (result.status === 'invalid') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-red-200 bg-[#FEF3F2] px-2 py-0.5 text-[11px] font-medium text-[#B42318]">
        <AlertCircle className="h-3 w-3" />
        Invalid
      </span>
    );
  }

  if (result.warnings.length > 0) {
    return (
      <span
        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-[#FFFAEB] px-2 py-0.5 text-[11px] font-medium text-[#B54708]"
        title={result.warnings[0].message}
      >
        <AlertTriangle className="h-3 w-3" />
        Valid*
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C5DFD4] bg-[#E7F3EE] px-2 py-0.5 text-[11px] font-medium text-[#12684A]">
      <CheckCircle2 className="h-3 w-3" />
      Valid
    </span>
  );
}
