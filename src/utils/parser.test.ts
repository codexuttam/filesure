import { describe, expect, it } from 'vitest';
import { countIdentifiers, parseBatch, parseIdentifier, splitInputLines } from './parser';
import { resultsToCsv, resultsToTsv } from './csv';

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
});

describe('parseBatch & large inputs & exports', () => {
  it('preserves duplicates, counts summaries accurately, and generates CSV/TSV', () => {
    const raw = [
      'U72900KA2021PTC148291',
      'AAB-4821',
      'u72900ka2021ptc148291',
      'U74999GJ2020XYZ112233',
      'BAD123',
    ].join('\n');

    const { results, summary } = parseBatch(raw, TEST_YEAR);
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

  it('handles 5,000 identifiers quickly without errors', () => {
    const items = Array.from({ length: 5000 }, (_, i) =>
      i % 3 === 0 ? 'AAB-4821' : 'U72900KA2021PTC148291'
    ).join('\n');

    const start = performance.now();
    const { results, summary } = parseBatch(items, TEST_YEAR);
    const elapsed = performance.now() - start;

    expect(results).toHaveLength(5000);
    expect(summary.valid).toBe(5000);
    expect(elapsed).toBeLessThan(1000);
  });
});
