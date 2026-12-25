import { Fragment, useMemo, useState, type RefObject } from 'react';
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
import type { BatchSummary, FilterType, ParsedIdentifierResult } from '../types/identifier';
import { downloadCsv, resultsToCsv, resultsToTsv } from '../utils/csv';
import { SummaryCards } from './SummaryCards';
import { ResultDetailPanel } from './ResultDetailPanel';

interface ResultsCardProps {
  searchInputRef: RefObject<HTMLInputElement | null>;
  results: ParsedIdentifierResult[];
  summary: BatchSummary;
}

const PAGE_SIZE = 50;

export function ResultsCard({ searchInputRef, results, summary }: ResultsCardProps) {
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

  function toggleAllVisible() {
    const allExpanded =
      visibleResults.length > 0 && visibleResults.every((r) => expandedIds.has(r.id));
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (allExpanded) {
        for (const r of visibleResults) next.delete(r.id);
      } else {
        for (const r of visibleResults) next.add(r.id);
      }
      return next;
    });
  }

  const allVisibleExpanded =
    visibleResults.length > 0 && visibleResults.every((r) => expandedIds.has(r.id));

  async function handleCopy() {
    const target = filteredResults.length > 0 ? filteredResults : results;
    const tsv = resultsToTsv(target);
    try {
      await navigator.clipboard.writeText(tsv);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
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
    <div className="animate-fade-slide-up flex min-w-0 flex-col rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_3px_rgba(29,36,51,0.04)] sm:p-6">
      {/* Card Header + Export actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[DM_Sans,Inter,sans-serif] text-lg font-semibold text-[#1D2433]">
            Validation Results
          </h2>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Click any row to inspect the full segment breakdown. Original order &amp; duplicates
            are preserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleAllVisible}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#4B5565] transition-colors hover:border-[#DFC7E4] hover:text-[#6E327B]"
          >
            {allVisibleExpanded ? 'Collapse all' : 'Expand all'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#1D2433] transition-colors hover:border-[#DFC7E4] hover:bg-[#FAF9FB]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#157347]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#9E55A9]" />
                Copy results
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E55A9] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#874192]"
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
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7280]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search identifier, state, year, error…"
            aria-label="Search validation results"
            className="w-full rounded-lg border border-[#E5E7EB] bg-[#FAF9FB] py-1.5 pl-8 pr-8 text-xs text-[#1D2433] placeholder-[#9CA3AF] transition-colors focus:border-[#9E55A9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9E55A9]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#6B7280] hover:text-[#1D2433]"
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
                aria-pressed={active}
                onClick={() => handleFilterChange(pill.key)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#9E55A9] bg-[#9E55A9] text-white'
                    : 'border-[#E5E7EB] bg-[#FAF9FB] text-[#4B5565] hover:border-[#DFC7E4]'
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
        <div className="mt-6 rounded-xl border border-dashed border-[#E5E7EB] bg-[#FAF9FB] px-4 py-10 text-center">
          <p className="text-sm font-medium text-[#1D2433]">No matching results</p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Try clearing your search query or switching the active filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
              setPage(1);
            }}
            className="mt-3 rounded-lg border border-[#DFC7E4] bg-white px-3 py-1.5 text-xs font-medium text-[#6E327B] hover:bg-[#F6EFF7]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="thin-scroll mt-4 hidden overflow-x-auto rounded-xl border border-[#E5E7EB] md:block">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#FAF9FB] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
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
              <tbody className="divide-y divide-[#F0EFF3]">
                {visibleResults.map((row) => {
                  const isExpanded = expandedIds.has(row.id);
                  return (
                    <Fragment key={row.id}>
                      <tr
                        onClick={() => toggleRow(row.id)}
                        className={`cursor-pointer transition-colors ${
                          isExpanded ? 'bg-[#F6EFF7]/65' : 'bg-white hover:bg-[#FAF9FB]'
                        }`}
                      >
                        <td className="py-3 pl-4 pr-3 align-top">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[11px] text-[#9CA3AF] tabular-nums">
                                #{row.rowNumber}
                              </span>
                              <code className="font-mono text-xs font-medium text-[#1D2433]">
                                {row.identifier}
                              </code>
                            </div>
                            {row.isDuplicate && (
                              <span className="inline-flex w-fit items-center rounded bg-[#F6EFF7] px-1.5 py-0.5 text-[10px] font-medium text-[#6E327B]">
                                Duplicate {row.occurrence}/{row.duplicateCount}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top">
                          <StatusBadge result={row} />
                        </td>
                        <td className="px-3 py-3 align-top font-medium text-[#1D2433]">
                          {row.entityType}
                        </td>
                        <td className="px-3 py-3 align-top text-[#4B5565]">{row.listedStatus}</td>
                        <td className="px-3 py-3 align-top text-[#4B5565]">{row.state}</td>
                        <td className="px-3 py-3 align-top font-mono text-[#4B5565] tabular-nums">
                          {row.incorporationYear}
                        </td>
                        <td className="max-w-[190px] px-3 py-3 align-top text-[#4B5565]">
                          <span className="block truncate" title={row.companyType}>
                            {row.companyType}
                          </span>
                          {row.errors.length > 0 && (
                            <span
                              className="mt-0.5 block truncate text-[11px] text-[#B42318]"
                              title={row.errors[0].message}
                            >
                              {row.errors[0].segment}:{' '}
                              {row.errors[0].code.replace(/_/g, ' ').toLowerCase()}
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
                            aria-label={`${isExpanded ? 'Hide' : 'View'} breakdown for ${row.identifier}`}
                            className="inline-flex items-center gap-1 rounded-md border border-[#DFC7E4] bg-white px-2 py-1 text-[11px] font-medium text-[#6E327B] hover:bg-[#F6EFF7]"
                          >
                            {isExpanded ? 'Hide' : 'View'}
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            />
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-[#FAF9FB]">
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

          {/* Mobile Card-Based View */}
          <div className="mt-4 space-y-2.5 md:hidden">
            {visibleResults.map((row) => {
              const isExpanded = expandedIds.has(row.id);
              return (
                <div
                  key={row.id}
                  className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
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
                          <span className="font-mono text-[10px] text-[#9CA3AF]">
                            #{row.rowNumber}
                          </span>
                          <code className="break-all font-mono text-xs font-semibold text-[#1D2433]">
                            {row.identifier}
                          </code>
                        </div>
                        {row.isDuplicate && (
                          <span className="mt-1 inline-flex rounded bg-[#F6EFF7] px-1.5 py-0.5 text-[10px] font-medium text-[#6E327B]">
                            Duplicate {row.occurrence}/{row.duplicateCount}
                          </span>
                        )}
                      </div>
                      <StatusBadge result={row} />
                    </div>

                    <div className="grid w-full grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#F0EFF3] pt-2 text-[11px]">
                      <div>
                        <span className="text-[#6B7280]">Entity: </span>
                        <span className="font-medium text-[#1D2433]">{row.entityType}</span>
                      </div>
                      <div>
                        <span className="text-[#6B7280]">Year: </span>
                        <span className="font-mono text-[#1D2433]">{row.incorporationYear}</span>
                      </div>
                      <div className="col-span-2 truncate">
                        <span className="text-[#6B7280]">State: </span>
                        <span className="text-[#1D2433]">{row.state}</span>
                      </div>
                      <div className="col-span-2 truncate">
                        <span className="text-[#6B7280]">Type: </span>
                        <span className="text-[#1D2433]">{row.companyType}</span>
                      </div>
                    </div>

                    {row.errors.length > 0 && (
                      <p className="w-full text-[11px] leading-snug text-[#B42318]">
                        {row.errors[0].message}
                      </p>
                    )}

                    <div className="flex w-full items-center justify-end gap-1 text-[11px] font-medium text-[#9E55A9]">
                      {isExpanded ? 'Hide breakdown' : 'View breakdown'}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[#E5E7EB] bg-[#FAF9FB] p-3">
                      <ResultDetailPanel result={row} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
            <span>
              Showing{' '}
              <strong className="font-medium text-[#1D2433] tabular-nums">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredResults.length)}
              </strong>{' '}
              of{' '}
              <strong className="font-medium text-[#1D2433] tabular-nums">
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
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#1D2433] disabled:cursor-not-allowed disabled:opacity-45"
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
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#1D2433] disabled:cursor-not-allowed disabled:opacity-45"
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
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-medium text-[#157347]">
      <CheckCircle2 className="h-3 w-3" />
      Valid
    </span>
  );
}
