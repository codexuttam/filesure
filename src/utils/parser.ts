import type {
  BatchSummary,
  CinBreakdown,
  InputLimitError,
  ParsedIdentifierResult,
  ValidationIssue,
} from '../types/identifier';
import {
  LISTING_STATUS_MAP,
  MCA_COMPANY_TYPES,
  MCA_STATE_CODES,
  MIN_INCORPORATION_YEAR,
} from './referenceData';

/**
 * Client-side input guardrails to keep validation responsive and prevent accidental browser freezes.
 * Input exceeding these limits is never silently truncated.
 */
export const INPUT_LIMITS = {
  MAX_IDENTIFIERS_PER_BATCH: 500,
  MAX_TOTAL_INPUT_CHARS: 20_000,
  MAX_LINE_LENGTH: 64,
} as const;

const DIGITS_ONLY = /^\d+$/;
const LETTERS_ONLY = /^[A-Z]+$/;
const LLPIN_REGEX = /^[A-Z]{3}-\d{4}$/;

/**
 * Splits raw multiline input into non-empty trimmed lines while preserving order and duplicates.
 */
export function splitInputLines(rawText: string): string[] {
  if (!rawText) return [];
  const lines = rawText.split(/\r?\n/);
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.length > 0) {
      result.push(trimmed);
    }
  }
  return result;
}

/**
 * Counts non-empty lines quickly for live input badge updates.
 */
export function countIdentifiers(rawText: string): number {
  if (!rawText) return 0;
  let count = 0;
  let start = 0;
  const len = rawText.length;
  for (let i = 0; i <= len; i++) {
    if (i === len || rawText.charCodeAt(i) === 10) {
      const slice = rawText.slice(start, i).trim();
      if (slice.length > 0) count++;
      start = i + 1;
    }
  }
  return count;
}

/**
 * Validates total character count and batch identifier count before parsing.
 * Returns null if within safe limits, or a descriptive error if exceeded.
 */
export function validateInputLimits(rawText: string): InputLimitError | null {
  if (rawText.length > INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS) {
    return {
      code: 'INPUT_TOO_LARGE',
      limit: INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS,
      actual: rawText.length,
      message: `Input exceeds the maximum size of ${INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS.toLocaleString()} characters (${rawText.length.toLocaleString()} entered). Please split your list into smaller batches — nothing has been truncated.`,
    };
  }

  const count = countIdentifiers(rawText);
  if (count > INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH) {
    return {
      code: 'TOO_MANY_IDENTIFIERS',
      limit: INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH,
      actual: count,
      message: `Maximum ${INPUT_LIMITS.MAX_IDENTIFIERS_PER_BATCH.toLocaleString()} identifiers per batch (${count.toLocaleString()} entered). Please remove extra lines or process in smaller batches — nothing has been truncated.`,
    };
  }

  return null;
}

/**
 * Validates and decodes a single normalized CIN or LLPIN string.
 */
export function parseIdentifier(
  originalInput: string,
  options: {
    rowNumber?: number;
    currentYear?: number;
    occurrence?: number;
    duplicateCount?: number;
  } = {}
): ParsedIdentifierResult {
  const rowNumber = options.rowNumber ?? 1;
  const currentYear = options.currentYear ?? new Date().getFullYear();
  const occurrence = options.occurrence ?? 1;
  const duplicateCount = options.duplicateCount ?? 1;
  const isDuplicate = duplicateCount > 1;

  const trimmed = originalInput.trim();
  const normalized = trimmed.toUpperCase();
  const id = `row-${rowNumber}-${normalized}`;

  // Case 0: Per-line maximum length exceeded (never silently truncated)
  if (trimmed.length > INPUT_LIMITS.MAX_LINE_LENGTH) {
    return {
      id,
      rowNumber,
      originalInput: trimmed,
      identifier: normalized,
      status: 'invalid',
      entityType: 'Unknown',
      listedStatus: '—',
      state: '—',
      stateCode: null,
      incorporationYear: '—',
      companyType: '—',
      isDuplicate,
      occurrence,
      duplicateCount,
      errors: [
        {
          code: 'LINE_TOO_LONG',
          segment: 'Line length',
          message: `Line exceeds maximum length of ${INPUT_LIMITS.MAX_LINE_LENGTH} characters (${trimmed.length} characters). Enter one CIN (21 chars) or LLPIN (8 chars) per line.`,
          severity: 'error',
        },
      ],
      warnings: [],
    };
  }

  // Case 1: Valid LLPIN (3 letters, hyphen, 4 digits = 8 chars)
  if (LLPIN_REGEX.test(normalized)) {
    const prefix = normalized.slice(0, 3);
    const separator = normalized.slice(3, 4);
    const sequenceNumber = normalized.slice(4, 8);

    return {
      id,
      rowNumber,
      originalInput: trimmed,
      identifier: normalized,
      status: 'valid',
      entityType: 'LLP',
      listedStatus: 'Not applicable',
      state: 'Not encoded',
      stateCode: null,
      incorporationYear: 'Not encoded',
      companyType: 'Limited Liability Partnership',
      isDuplicate,
      occurrence,
      duplicateCount,
      errors: [],
      warnings: [],
      llpin: {
        prefix,
        separator,
        sequenceNumber,
      },
    };
  }

  // Case 2: 21-character candidate CIN -> perform detailed per-segment validation
  if (normalized.length === 21) {
    const listingCode = normalized.slice(0, 1);
    const industryCode = normalized.slice(1, 6);
    const stateCode = normalized.slice(6, 8);
    const incorporationYear = normalized.slice(8, 12);
    const companyTypeCode = normalized.slice(12, 15);
    const registrationNumber = normalized.slice(15, 21);

    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];

    // 1. Listing status (index 0)
    const listingLabel = LISTING_STATUS_MAP[listingCode] ?? `Invalid (${listingCode})`;
    if (!LISTING_STATUS_MAP[listingCode]) {
      errors.push({
        code: 'INVALID_LISTING_STATUS',
        segment: 'Listing status',
        message: `Invalid listing-status character "${listingCode}". Expected "L" (Listed) or "U" (Unlisted).`,
        severity: 'error',
      });
    }

    // 2. Industry code (indices 1-5)
    if (!DIGITS_ONLY.test(industryCode)) {
      errors.push({
        code: 'NON_NUMERIC_INDUSTRY_CODE',
        segment: 'Industry code',
        message: `Non-numeric industry code "${industryCode}". Positions 2–6 must be 5 digits.`,
        severity: 'error',
      });
    }

    // 3. State code (indices 6-7)
    const knownStateName = MCA_STATE_CODES[stateCode];
    const stateName = knownStateName ?? `Unknown (${stateCode})`;
    if (!knownStateName) {
      errors.push({
        code: 'INVALID_STATE_CODE',
        segment: 'State code',
        message: `Invalid or unknown state code "${stateCode}". Expected a valid 2-letter MCA state/UT code (e.g., MH, KA, DL).`,
        severity: 'error',
      });
    }

    // 4. Incorporation year (indices 8-11)
    if (!DIGITS_ONLY.test(incorporationYear)) {
      errors.push({
        code: 'INVALID_INCORPORATION_YEAR',
        segment: 'Incorporation year',
        message: `Invalid incorporation year "${incorporationYear}". Positions 9–12 must be a 4-digit year.`,
        severity: 'error',
      });
    } else {
      const yearNum = Number.parseInt(incorporationYear, 10);
      if (yearNum < MIN_INCORPORATION_YEAR || yearNum > currentYear) {
        errors.push({
          code: 'INVALID_INCORPORATION_YEAR',
          segment: 'Incorporation year',
          message: `Invalid incorporation year "${incorporationYear}". Expected a year between ${MIN_INCORPORATION_YEAR} and ${currentYear}.`,
          severity: 'error',
        });
      }
    }

    // 5. Company type code (indices 12-14)
    const knownCompanyType = MCA_COMPANY_TYPES[companyTypeCode];
    let isKnownCompanyType = Boolean(knownCompanyType);
    let companyTypeName = knownCompanyType ?? `Unrecognised (${companyTypeCode})`;

    if (!LETTERS_ONLY.test(companyTypeCode)) {
      isKnownCompanyType = false;
      companyTypeName = `Invalid (${companyTypeCode})`;
      errors.push({
        code: 'INVALID_COMPANY_TYPE_FORMAT',
        segment: 'Company type',
        message: `Invalid company-type code "${companyTypeCode}". Positions 13–15 must be 3 uppercase letters.`,
        severity: 'error',
      });
    } else if (!knownCompanyType) {
      // Do NOT mark structurally valid CIN invalid solely because the company-type code is unrecognized
      warnings.push({
        code: 'UNKNOWN_COMPANY_TYPE_CODE',
        segment: 'Company type',
        message: `Unrecognised company-type code "${companyTypeCode}". Structure is valid, but classification is not in the standard MCA code map.`,
        severity: 'warning',
      });
    }

    // 6. ROC registration number (indices 15-20)
    if (!DIGITS_ONLY.test(registrationNumber)) {
      errors.push({
        code: 'NON_NUMERIC_REGISTRATION_NUMBER',
        segment: 'Registration number',
        message: `Non-numeric registration number "${registrationNumber}". Last 6 characters must be digits.`,
        severity: 'error',
      });
    }

    const cin: CinBreakdown = {
      listingCode,
      listingLabel,
      industryCode,
      stateCode,
      stateName,
      incorporationYear,
      companyTypeCode,
      companyTypeName,
      isKnownCompanyType,
      registrationNumber,
    };

    const isValid = errors.length === 0;

    return {
      id,
      rowNumber,
      originalInput: trimmed,
      identifier: normalized,
      status: isValid ? 'valid' : 'invalid',
      entityType: isValid ? 'Company' : 'Unknown',
      listedStatus: LISTING_STATUS_MAP[listingCode] ?? 'Invalid',
      state: knownStateName ? `${knownStateName} (${stateCode})` : `Unknown (${stateCode})`,
      stateCode,
      incorporationYear: DIGITS_ONLY.test(incorporationYear) ? incorporationYear : 'Invalid',
      companyType: knownCompanyType ?? (LETTERS_ONLY.test(companyTypeCode) ? `Unrecognised (${companyTypeCode})` : 'Invalid'),
      isDuplicate,
      occurrence,
      duplicateCount,
      errors,
      warnings,
      cin,
    };
  }

  // Case 3: Likely malformed LLPIN (6–10 chars, starts with letters, contains alphanumeric or hyphen)
  const looksLikeLlpin =
    normalized.length >= 6 &&
    normalized.length <= 10 &&
    /^[A-Z]{2,4}-?[A-Z0-9]{2,6}$/.test(normalized);

  if (looksLikeLlpin) {
    const errors: ValidationIssue[] = [];
    if (normalized.length === 7 && /^[A-Z]{3}\d{4}$/.test(normalized)) {
      errors.push({
        code: 'INVALID_LLPIN_FORMAT',
        segment: 'LLPIN format',
        message: `Incorrect LLPIN format. Missing hyphen — expected "${normalized.slice(0, 3)}-${normalized.slice(3)}" (3 letters, hyphen, 4 digits).`,
        severity: 'error',
      });
    } else {
      errors.push({
        code: 'INVALID_LLPIN_FORMAT',
        segment: 'LLPIN format',
        message: `Incorrect LLPIN format (${normalized.length} chars). Expected 8 characters as 3 letters, a hyphen, and 4 digits (e.g., AAA-1234).`,
        severity: 'error',
      });
    }

    return {
      id,
      rowNumber,
      originalInput: trimmed,
      identifier: normalized,
      status: 'invalid',
      entityType: 'Unknown',
      listedStatus: '—',
      state: '—',
      stateCode: null,
      incorporationYear: '—',
      companyType: '—',
      isDuplicate,
      occurrence,
      duplicateCount,
      errors,
      warnings: [],
    };
  }

  // Case 4: Generic length / format mismatch
  const errors: ValidationIssue[] = [
    {
      code: 'INCORRECT_LENGTH',
      segment: 'Length',
      message: `Incorrect identifier length (${normalized.length} characters). Expected a 21-character CIN or an 8-character LLPIN (e.g., AAA-1234).`,
      severity: 'error',
    },
  ];

  if (/[^A-Z0-9-]/.test(normalized)) {
    errors.push({
      code: 'INVALID_CHARACTERS',
      segment: 'Characters',
      message: 'Contains unsupported characters. Only letters (A–Z), digits (0–9), and a hyphen for LLPINs are allowed.',
      severity: 'error',
    });
  }

  return {
    id,
    rowNumber,
    originalInput: trimmed,
    identifier: normalized,
    status: 'invalid',
    entityType: 'Unknown',
    listedStatus: '—',
    state: '—',
    stateCode: null,
    incorporationYear: '—',
    companyType: '—',
    isDuplicate,
    occurrence,
    duplicateCount,
    errors,
    warnings: [],
  };
}

/**
 * Parses and validates an entire batch of raw multiline input.
 * Preserves original input order and duplicate entries while computing summary counts.
 * Rejects inputs exceeding safe batch/character limits without silent truncation.
 */
export function parseBatch(
  rawText: string,
  currentYear: number = new Date().getFullYear()
): { results: ParsedIdentifierResult[]; summary: BatchSummary; limitError: InputLimitError | null } {
  const emptySummary: BatchSummary = {
    total: 0,
    valid: 0,
    invalid: 0,
    companies: 0,
    llps: 0,
    warnings: 0,
    duplicates: 0,
  };

  const limitError = validateInputLimits(rawText);
  if (limitError) {
    return {
      results: [],
      summary: emptySummary,
      limitError,
    };
  }

  const lines = splitInputLines(rawText);
  if (lines.length === 0) {
    return {
      results: [],
      summary: emptySummary,
      limitError: null,
    };
  }

  // First pass: count occurrences of each normalized identifier
  const totals = new Map<string, number>();
  for (let i = 0; i < lines.length; i++) {
    const norm = lines[i].toUpperCase();
    totals.set(norm, (totals.get(norm) ?? 0) + 1);
  }

  // Second pass: parse in original order, tracking occurrence index
  const seen = new Map<string, number>();
  const results: ParsedIdentifierResult[] = new Array(lines.length);
  let valid = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let warnings = 0;
  let duplicates = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const norm = raw.toUpperCase();
    const occ = (seen.get(norm) ?? 0) + 1;
    seen.set(norm, occ);
    const dupCount = totals.get(norm) ?? 1;

    const parsed = parseIdentifier(raw, {
      rowNumber: i + 1,
      currentYear,
      occurrence: occ,
      duplicateCount: dupCount,
    });

    results[i] = parsed;

    if (parsed.status === 'valid') {
      valid++;
      if (parsed.entityType === 'Company') companies++;
      if (parsed.entityType === 'LLP') llps++;
    } else {
      invalid++;
    }

    if (parsed.warnings.length > 0) warnings++;
    if (occ > 1) duplicates++;
  }

  return {
    results,
    summary: {
      total: lines.length,
      valid,
      invalid,
      companies,
      llps,
      warnings,
      duplicates,
    },
    limitError: null,
  };
}
