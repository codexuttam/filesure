# FileSure — CIN & LLPIN Checker

A production-quality, client-side **Corporate Identification Number (CIN)** and **Limited Liability Partnership Identification Number (LLPIN)** validator and decoder designed for Chartered Accountants, lawyers, investors, and business owners.

Built with React, TypeScript, Tailwind CSS, and Lucide icons. Runs 100% locally in the browser with no backend required.

## Features

- **Bulk Validation & Decoding**: Validate and decode one or thousands of CINs and LLPINs in a single pass with pagination to keep large batches responsive.
- **Exact Segment-Level Errors**: Produces specific, actionable diagnostics instead of generic invalid messages:
  - Incorrect identifier length
  - Invalid listing-status character (`L`/`U`)
  - Non-numeric industry code
  - Invalid or unknown 2-letter MCA state/UT code
  - Invalid incorporation year (format or out-of-range)
  - Malformed or non-alphabetic company-type code
  - Non-numeric ROC registration number
  - Incorrect LLPIN format (including missing hyphen detection)
- **Honest Classification Handling**: Structurally valid CINs with an unrecognised 3-letter company-type code remain marked **Valid** with a classification notice rather than being falsely rejected.
- **Order & Duplicate Preservation**: Trims whitespace, normalizes to uppercase, skips empty lines, preserves original input order, and flags duplicate entries (`occurrence/total`).
- **Interactive Filtering & Search**: Click summary KPI cards (`Total`, `Valid`, `Invalid`, `Companies`, `LLPs`), filter by notices/duplicates, or search by identifier, state, year, entity type, or error text.
- **Expandable Breakdowns**: Inspect every CIN segment or LLPIN component inline on desktop tables or mobile cards.
- **Clipboard & CSV Export**: Paste from clipboard, run with `Ctrl/⌘ + Enter`, copy filtered results as TSV, or download UTF-8 CSV reports.
- **Responsive Design**: Two-column desktop layout with sticky input card, compact tablet layout, and overflow-free mobile card layout.

## Tech Stack

- **React 19** + **TypeScript 5** (strict mode)
- **Vite 6**
- **Tailwind CSS v4**
- **Lucide React**
- **Vitest** (unit tests for parsing, validation, duplicates, and CSV/TSV export)

## Project Structure

```text
src/
├── components/
│   ├── EmptyResultsState.tsx   # Pre-run empty state & example preview
│   ├── Header.tsx              # FileSure nav bar with Tools dropdown
│   ├── Hero.tsx                # Compact breadcrumb, title, feature pills
│   ├── HowItWorksFooter.tsx    # CIN/LLPIN guide & MCA disclaimer
│   ├── InputCard.tsx           # Multiline input, actions, shortcut, note
│   ├── ResultDetailPanel.tsx   # Expandable CIN/LLPIN segment breakdown
│   ├── ResultsCard.tsx         # Summary KPIs, search, table/cards, export
│   └── SummaryCards.tsx        # Clickable filter KPI strip
├── types/
│   └── identifier.ts           # Strict TypeScript interfaces & types
├── utils/
│   ├── csv.ts                  # RFC-4180 CSV & TSV export helpers
│   ├── parser.test.ts          # Vitest test suite (16 tests)
│   ├── parser.ts               # Core CIN/LLPIN validation & batch parser
│   └── referenceData.ts        # MCA state codes, company types & samples
├── App.tsx                     # Workspace state orchestration
├── index.css                   # Tailwind v4 theme tokens & base styles
└── main.tsx                    # App entry point
```

## Validation Logic

### CIN Format (21 characters)

| Positions | Length | Segment | Rule |
| :--- | :---: | :--- | :--- |
| 1 | 1 | Listing status | `L` (Listed) or `U` (Unlisted) |
| 2–6 | 5 | Industry code | Numeric digits (`0–9`) |
| 7–8 | 2 | State / UT code | Official 2-letter MCA state/UT code (37 entries) |
| 9–12 | 4 | Incorporation year | 4-digit year between `1850` and the current year |
| 13–15 | 3 | Company type code | 3 uppercase letters (known codes decoded; unknown flagged as notice) |
| 16–21 | 6 | ROC registration no. | Numeric digits (`0–9`) |

### LLPIN Format (8 characters)

| Positions | Length | Segment | Rule |
| :--- | :---: | :--- | :--- |
| 1–3 | 3 | Prefix | 3 uppercase letters (`A–Z`) |
| 4 | 1 | Separator | Hyphen (`-`) |
| 5–8 | 4 | Sequence number | 4 numeric digits (`0–9`) |

LLPINs do **not** encode state, incorporation year, or listing status.

## Limitations

- **No live MCA verification**: This application performs client-side *format validation* and *segment decoding* only. It does not call any API, does not store company records, and does not verify whether an entity exists, is active, or is compliant with the Ministry of Corporate Affairs (MCA).
- **Sample inputs**: Included sample identifiers are synthetic/illustrative examples for demonstrating valid, warning, duplicate, and invalid format cases.

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Typecheck
npm run typecheck

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Deployment

Since the app has no backend, the generated `dist/` folder can be deployed directly to any static host:

- **Vercel / Netlify**: Connect the repository, set build command to `npm run build`, and output directory to `dist`.
- **Cloudflare Pages / GitHub Pages**: Serve the static `dist/` output.

## License

Built for [FileSure](https://www.filesure.in/).
