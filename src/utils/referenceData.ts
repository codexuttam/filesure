/**
 * Official MCA / ROC 2-letter state and union territory codes used in Indian CINs.
 * Source: Ministry of Corporate Affairs (MCA) CIN specification.
 */
export const MCA_STATE_CODES: Readonly<Record<string, string>> = {
  AN: 'Andaman & Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman & Diu',
  DL: 'Delhi',
  DN: 'Dadra & Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu & Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  WB: 'West Bengal',
};

/**
 * Known MCA CIN company type / ownership classification codes (positions 13–15).
 * Structurally valid 3-letter codes outside this map are flagged with a warning
 * rather than marked invalid, per MCA format rules.
 */
export const MCA_COMPANY_TYPES: Readonly<Record<string, string>> = {
  PTC: 'Private Limited Company',
  PLC: 'Public Limited Company',
  FTC: 'Subsidiary of Foreign Company',
  GOI: 'Government of India Company',
  SGC: 'State Government Company',
  GAP: 'Government Company (Private)',
  GAT: 'Government Company (Public)',
  NPL: 'Not-for-Profit (Section 8)',
  OPC: 'One Person Company',
  ULL: 'Unlimited Liability (Private)',
  ULT: 'Unlimited Liability (Public)',
};

export const LISTING_STATUS_MAP: Readonly<Record<string, string>> = {
  L: 'Listed',
  U: 'Unlisted',
};

/** Earliest incorporation year accepted for Indian companies under modern/pre-1956 registries. */
export const MIN_INCORPORATION_YEAR = 1850;

/**
 * Synthetic/illustrative format-valid and intentionally malformed sample inputs.
 * These are structural examples for testing the decoder (not live MCA records).
 */
export const SAMPLE_IDENTIFIERS: readonly string[] = [
  'U72900KA2021PTC148291',
  'L17110MH1973PLC019786',
  'AAB-4821',
  'U85110DL2019NPL349812',
  'U62013TG2022OPC164502',
  'U74999GJ2020XYZ112233',
  'AAZ-9014',
  'X72900MH2020PTC123456',
  'U72A00KA2021PTC148291',
  'U72900ZZ2021PTC148291',
  'U72900MH2099PTC123456',
  'U72900MH2021PTC1234AB',
  'AAB4821',
  'U72900KA2021PTC148291',
  'SHORT123',
];
