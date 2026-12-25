export type EntityType = 'Company' | 'LLP' | 'Unknown';

export type ValidationStatus = 'valid' | 'invalid';

export type ValidationIssueCode =
  | 'INCORRECT_LENGTH'
  | 'INVALID_LISTING_STATUS'
  | 'NON_NUMERIC_INDUSTRY_CODE'
  | 'INVALID_STATE_CODE'
  | 'INVALID_INCORPORATION_YEAR'
  | 'INVALID_COMPANY_TYPE_FORMAT'
  | 'UNKNOWN_COMPANY_TYPE_CODE'
  | 'NON_NUMERIC_REGISTRATION_NUMBER'
  | 'INVALID_LLPIN_FORMAT'
  | 'INVALID_CHARACTERS'
  | 'LINE_TOO_LONG';

export interface ValidationIssue {
  code: ValidationIssueCode;
  segment: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface CinBreakdown {
  listingCode: string;
  listingLabel: string;
  industryCode: string;
  stateCode: string;
  stateName: string;
  incorporationYear: string;
  companyTypeCode: string;
  companyTypeName: string;
  isKnownCompanyType: boolean;
  registrationNumber: string;
}

export interface LlpinBreakdown {
  prefix: string;
  separator: string;
  sequenceNumber: string;
}

export interface ParsedIdentifierResult {
  /** Stable unique ID for React rendering (index-based to preserve duplicates) */
  id: string;
  /** 1-based position in the original non-empty input list */
  rowNumber: number;
  /** Original raw line trimmed */
  originalInput: string;
  /** Normalized uppercase identifier */
  identifier: string;
  /** Overall format validation status */
  status: ValidationStatus;
  /** Detected entity type */
  entityType: EntityType;
  /** Listed status label for table display */
  listedStatus: string;
  /** State label for table display */
  state: string;
  /** State code if CIN */
  stateCode: string | null;
  /** Incorporation year label for table display */
  incorporationYear: string;
  /** Company type label for table display */
  companyType: string;
  /** True if the exact normalized identifier appears more than once in input */
  isDuplicate: boolean;
  /** Occurrence index (1, 2, 3...) for duplicate tracking */
  occurrence: number;
  /** Total times this normalized identifier appears in the batch */
  duplicateCount: number;
  /** Detailed blocking format errors */
  errors: ValidationIssue[];
  /** Non-blocking warnings (e.g., unrecognized but structurally valid company type) */
  warnings: ValidationIssue[];
  /** Populated when parsed as CIN (even if invalid, for per-segment inspection) */
  cin?: CinBreakdown;
  /** Populated when parsed as valid LLPIN */
  llpin?: LlpinBreakdown;
}

export interface BatchSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  warnings: number;
  duplicates: number;
}

export type FilterType = 'all' | 'valid' | 'invalid' | 'company' | 'llp' | 'warning' | 'duplicate';

export interface InputLimitError {
  code: 'TOO_MANY_IDENTIFIERS' | 'INPUT_TOO_LARGE';
  message: string;
  limit: number;
  actual: number;
}
