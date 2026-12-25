import { describe, expect, it } from 'vitest';
import {
  INPUT_LIMITS,
  countIdentifiers,
  parseBatch,
  parseIdentifier,
  splitInputLines,
  validateInputLimits,
} from './parser';
import {
  escapeCsvCell,
  escapeTsvCell,
  resultsToCsv,
  resultsToTsv,
  sanitizeSpreadsheetFormula,
} from './csv';

const TEST_YEAR = 2026;

describe('splitInputLines & countIdentifiers', () => {
  it('trims whitespace, ignores empty lines, and preserves duplicates and order', () => {
    const raw = '  U72900KA2021PTC148291  \n\n   \r\naab-4821\nU72900KA2021PTC148291\n';
    expect(splitInputLines(raw)).toEqual([
      'U72900KA2021PTC148291',
      'aab-4821',
      'U72900KA2021PTC148291',
    ]);
    expect(countIdentifiers(raw)).toBe(3);
  });

  it('returns empty for whitespace-only input', () => {
    expect(splitInputLines('   \n\n\t  ')).toEqual([]);
    expect(countIdentifiers('   \n\n\t  ')).toBe(0);
  });
});

describe('parseIdentifier — valid CINs', () => {
  it('decodes a valid unlisted Private Limited Company CIN', () => {
    const r = parseIdentifier('  u72900ka2021ptc148291  ', { currentYear: TEST_YEAR });
    expect(r.status).toBe('valid');
    expect(r.entityType).toBe('Company');
    expect(r.identifier).toBe('U72900KA2021PTC148291');
    expect(r.listedStatus).toBe('Unlisted');
    expect(r.stateCode).toBe('KA');
    expect(r.state).toBe('Karnataka (KA)');
    expect(r.incorporationYear).toBe('2021');
    expect(r.companyType).toBe('Private Limited Company');
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual([]);
    expect(r.cin?.industryCode).toBe('72900');
    expect(r.cin?.registrationNumber).toBe('148291');
  });

  it('decodes a valid listed Public Limited Company CIN', () => {
    const r = parseIdentifier('L17110MH1973PLC019786', { currentYear: TEST_YEAR });
    expect(r.status).toBe('valid');
    expect(r.listedStatus).toBe('Listed');
    expect(r.state).toBe('Maharashtra (MH)');
    expect(r.companyType).toBe('Public Limited Company');
  });

  it('keeps structurally valid CIN with unknown company-type code as VALID with a warning', () => {
    const r = parseIdentifier('U74999GJ2020XYZ112233', { currentYear: TEST_YEAR });
    expect(r.status).toBe('valid');
    expect(r.entityType).toBe('Company');
    expect(r.companyType).toBe('Unrecognised (XYZ)');
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0].code).toBe('UNKNOWN_COMPANY_TYPE_CODE');
  });
});

describe('parseIdentifier — valid LLPINs', () => {
  it('decodes a valid LLPIN with expected non-encoded fields', () => {
    const r = parseIdentifier('aab-4821', { currentYear: TEST_YEAR });
    expect(r.status).toBe('valid');
    expect(r.entityType).toBe('LLP');
    expect(r.identifier).toBe('AAB-4821');
    expect(r.listedStatus).toBe('Not applicable');
    expect(r.state).toBe('Not encoded');
    expect(r.incorporationYear).toBe('Not encoded');
    expect(r.companyType).toBe('Limited Liability Partnership');
    expect(r.llpin).toEqual({
      prefix: 'AAB',
      separator: '-',
      sequenceNumber: '4821',
    });
  });
});

describe('parseIdentifier — specific error handling', () => {
  it('flags invalid listing status character', () => {
    const r = parseIdentifier('X72900MH2020PTC123456', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'INVALID_LISTING_STATUS')).toBe(true);
  });

  it('flags non-numeric industry code', () => {
    const r = parseIdentifier('U72A00KA2021PTC148291', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'NON_NUMERIC_INDUSTRY_CODE')).toBe(true);
  });

  it('flags invalid/unknown state code', () => {
    const r = parseIdentifier('U72900ZZ2021PTC148291', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'INVALID_STATE_CODE')).toBe(true);
  });

  it('flags invalid incorporation year (future & non-numeric & too early)', () => {
    expect(
      parseIdentifier('U72900MH2099PTC123456', { currentYear: TEST_YEAR }).errors.some(
        (e) => e.code === 'INVALID_INCORPORATION_YEAR'
      )
    ).toBe(true);
    expect(
      parseIdentifier('U72900MH1799PTC123456', { currentYear: TEST_YEAR }).errors.some(
        (e) => e.code === 'INVALID_INCORPORATION_YEAR'
      )
    ).toBe(true);
    expect(
      parseIdentifier('U72900MH20A1PTC123456', { currentYear: TEST_YEAR }).errors.some(
        (e) => e.code === 'INVALID_INCORPORATION_YEAR'
      )
    ).toBe(true);
  });

  it('flags malformed company-type code when non-alphabetic', () => {
    const r = parseIdentifier('U72900MH2021P1C123456', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'INVALID_COMPANY_TYPE_FORMAT')).toBe(true);
  });

  it('flags non-numeric ROC registration number', () => {
    const r = parseIdentifier('U72900MH2021PTC1234AB', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'NON_NUMERIC_REGISTRATION_NUMBER')).toBe(true);
  });

  it('flags malformed LLPIN missing hyphen', () => {
    const r = parseIdentifier('AAB4821', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'INVALID_LLPIN_FORMAT')).toBe(true);
    expect(r.errors[0].message).toContain('AAB-4821');
  });

  it('flags incorrect length and invalid characters', () => {
    const r = parseIdentifier('BAD@ID', { currentYear: TEST_YEAR });
    expect(r.status).toBe('invalid');
    expect(r.errors.some((e) => e.code === 'INCORRECT_LENGTH')).toBe(true);
    expect(r.errors.some((e) => e.code === 'INVALID_CHARACTERS')).toBe(true);
  });

  it('flags lines exceeding MAX_LINE_LENGTH without truncating', () => {
    const exactLimit = 'A'.repeat(INPUT_LIMITS.MAX_LINE_LENGTH);
    const overLimit = 'A'.repeat(INPUT_LIMITS.MAX_LINE_LENGTH + 1);

    const exactRes = parseIdentifier(exactLimit, { currentYear: TEST_YEAR });
    expect(exactRes.errors.some((e) => e.code === 'LINE_TOO_LONG')).toBe(false);
    expect(exactRes.errors.some((e) => e.code === 'INCORRECT_LENGTH')).toBe(true);

    const overRes = parseIdentifier(overLimit, { currentYear: TEST_YEAR });
    expect(overRes.status).toBe('invalid');
    expect(overRes.errors[0].code).toBe('LINE_TOO_LONG');
    expect(overRes.originalInput.length).toBe(INPUT_LIMITS.MAX_LINE_LENGTH + 1);
  });
});

describe('Input size guard boundaries', () => {
  it('accepts exactly 500 identifiers and rejects 501 without silent truncation', () => {
    const exactly500 = Array.from({ length: 500 }, () => 'AAB-4821').join('\n');
    expect(validateInputLimits(exactly500)).toBeNull();

    const okBatch = parseBatch(exactly500, TEST_YEAR);
    expect(okBatch.limitError).toBeNull();
    expect(okBatch.results).toHaveLength(500);
    expect(okBatch.summary.valid).toBe(500);

    const over500 = Array.from({ length: 501 }, () => 'AAB-4821').join('\n');
    const err = validateInputLimits(over500);
    expect(err?.code).toBe('TOO_MANY_IDENTIFIERS');
    expect(err?.actual).toBe(501);
    expect(err?.limit).toBe(500);

    const rejected = parseBatch(over500, TEST_YEAR);
    expect(rejected.limitError?.code).toBe('TOO_MANY_IDENTIFIERS');
    expect(rejected.results).toHaveLength(0);
  });

  it('accepts exactly MAX_TOTAL_INPUT_CHARS and rejects +1 char', () => {
    const maxChars = 'A'.repeat(INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS);
    expect(validateInputLimits(maxChars)).toBeNull();

    const overChars = 'A'.repeat(INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS + 1);
    const err = validateInputLimits(overChars);
    expect(err?.code).toBe('INPUT_TOO_LARGE');
    expect(err?.actual).toBe(INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS + 1);
    expect(err?.limit).toBe(INPUT_LIMITS.MAX_TOTAL_INPUT_CHARS);

    const rejected = parseBatch(overChars, TEST_YEAR);
    expect(rejected.limitError?.code).toBe('INPUT_TOO_LARGE');
    expect(rejected.results).toHaveLength(0);
  });

  it('rejects a 5,000-identifier paste cleanly with INPUT_TOO_LARGE', () => {
    const items = Array.from({ length: 5000 }, () => 'U72900KA2021PTC148291').join('\n');
    const res = parseBatch(items, TEST_YEAR);
    expect(res.limitError).not.toBeNull();
    expect(res.results).toHaveLength(0);
  });
});

describe('CSV & TSV formula injection sanitization', () => {
  it('prefixes dangerous formula starters with a single quote', () => {
    expect(sanitizeSpreadsheetFormula('=CMD|\' /C calc\'!A0')).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeSpreadsheetFormula('+1+1')).toBe("'+1+1");
    expect(sanitizeSpreadsheetFormula('-2+3')).toBe("'-2+3");
    expect(sanitizeSpreadsheetFormula('@SUM(1+1)')).toBe("'@SUM(1+1)");
    expect(sanitizeSpreadsheetFormula('\t=1+1')).toBe("'\t=1+1");
    expect(sanitizeSpreadsheetFormula('\r=1+1')).toBe("'\r=1+1");
  });

  it('leaves normal identifiers and em-dash placeholders untouched', () => {
    expect(sanitizeSpreadsheetFormula('U72900KA2021PTC148291')).toBe('U72900KA2021PTC148291');
    expect(sanitizeSpreadsheetFormula('AAB-4821')).toBe('AAB-4821');
    expect(sanitizeSpreadsheetFormula('—')).toBe('—');
    expect(sanitizeSpreadsheetFormula('')).toBe('');
  });

  it('handles CSV quoting for commas, quotes, and newlines alongside formula sanitization', () => {
    expect(escapeCsvCell('=1+1,"test"')).toBe('"\'=1+1,""test"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvCell('simple,value')).toBe('"simple,value"');
  });

  it('neutralizes formula prefixes and flattens tabs/newlines in TSV export', () => {
    expect(escapeTsvCell('=1+1\tINJECTED\nROW2')).toBe("'=1+1 INJECTED ROW2");
    expect(escapeTsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
  });

  it('sanitizes malicious formula payloads inside full resultsToCsv and resultsToTsv output', () => {
    const raw = ['=SUM(1,2)', '+cmd|calc', '-1+2', '@HYPERLINK("https://evil.example")'].join('\n');
    const { results } = parseBatch(raw, TEST_YEAR);

    const csv = resultsToCsv(results);
    expect(csv).toContain("\"'=SUM(1,2)\"");
    expect(csv).toContain("'+CMD|CALC");
    expect(csv).toContain("'-1+2");
    expect(csv).toContain("\"'@HYPERLINK(\"\"HTTPS://EVIL.EXAMPLE\"\")\"");

    const tsv = resultsToTsv(results);
    expect(tsv).toContain("'=SUM(1,2)\t");
    expect(tsv).toContain("'+CMD|CALC\t");
    expect(tsv).toContain("'-1+2\t");
    expect(tsv).toContain("'@HYPERLINK(\"HTTPS://EVIL.EXAMPLE\")\t");
  });
});

describe('parseBatch — duplicates & exports', () => {
  it('preserves duplicates, counts summaries accurately, and generates CSV/TSV', () => {
    const raw = [
      'U72900KA2021PTC148291',
      'AAB-4821',
      'u72900ka2021ptc148291',
      'U74999GJ2020XYZ112233',
      'BAD123',
    ].join('\n');

    const { results, summary, limitError } = parseBatch(raw, TEST_YEAR);
    expect(limitError).toBeNull();
    expect(summary).toEqual({
      total: 5,
      valid: 4,
      invalid: 1,
      companies: 3,
      llps: 1,
      warnings: 1,
      duplicates: 1,
    });
    expect(results[0].isDuplicate).toBe(true);
    expect(results[0].occurrence).toBe(1);
    expect(results[2].occurrence).toBe(2);

    const csv = resultsToCsv(results);
    expect(csv.split('\r\n')).toHaveLength(6); // header + 5 rows
    expect(csv).toContain('Karnataka (KA)');

    const tsv = resultsToTsv(results);
    expect(tsv.split('\n')).toHaveLength(6);
  });
});
