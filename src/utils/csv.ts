import type { ParsedIdentifierResult } from '../types/identifier';

function escapeCsvCell(value: string): string {
  const needsQuotes = /[",\r\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

const CSV_HEADERS = [
  'Row',
  'Identifier',
  'Original Input',
  'Status',
  'Entity Type',
  'Listed Status',
  'Industry Code',
  'State Code',
  'State',
  'Incorporation Year',
  'Company Type Code',
  'Company Type',
  'ROC Reg. Number',
  'LLPIN Prefix',
  'LLPIN Sequence',
  'Duplicate',
  'Warnings',
  'Errors',
];

export function resultsToCsv(results: readonly ParsedIdentifierResult[]): string {
  const rows: string[] = [CSV_HEADERS.map(escapeCsvCell).join(',')];

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    const row = [
      String(r.rowNumber),
      r.identifier,
      r.originalInput,
      r.status === 'valid' ? 'Valid' : 'Invalid',
      r.entityType,
      r.listedStatus,
      r.cin?.industryCode ?? '',
      r.cin?.stateCode ?? '',
      r.state,
      r.incorporationYear,
      r.cin?.companyTypeCode ?? '',
      r.companyType,
      r.cin?.registrationNumber ?? '',
      r.llpin?.prefix ?? '',
      r.llpin?.sequenceNumber ?? '',
      r.isDuplicate ? `Yes (${r.occurrence}/${r.duplicateCount})` : 'No',
      r.warnings.map((w) => w.message).join(' | '),
      r.errors.map((e) => e.message).join(' | '),
    ];
    rows.push(row.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}

export function resultsToTsv(results: readonly ParsedIdentifierResult[]): string {
  const header = [
    'Identifier',
    'Status',
    'Entity Type',
    'Listed Status',
    'State',
    'Incorporation Year',
    'Company Type',
    'Issues',
  ].join('\t');

  const lines = results.map((r) => {
    const issues = [...r.errors, ...r.warnings].map((i) => i.message).join('; ');
    return [
      r.identifier,
      r.status === 'valid' ? 'Valid' : 'Invalid',
      r.entityType,
      r.listedStatus,
      r.state,
      r.incorporationYear,
      r.companyType,
      issues,
    ].join('\t');
  });

  return [header, ...lines].join('\n');
}

export function downloadCsv(csvContent: string, filename: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
