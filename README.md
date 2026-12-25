# FileSure — CIN & LLPIN Checker

A production-quality, client-side **Corporate Identification Number (CIN)** and **Limited Liability Partnership Identification Number (LLPIN)** validator and decoder designed for Chartered Accountants, lawyers, investors, and business owners.

**Live Deployment:** _Placeholder — add your Vercel URL after deployment (e.g., `https://filesure-cin-checker.vercel.app`)_

Built with React, TypeScript, Tailwind CSS, and Lucide icons. Runs 100% locally in the browser with no backend required.

## Features

- **Bulk Validation & Decoding**: Validate and decode up to **500 identifiers per batch** (20,000 total characters, 64 characters per line) with clear limit errors and zero silent truncation.
- **CSV / TSV Formula Injection Protection**: Sanitizes all exported spreadsheet values against formula prefixes (`=`, `+`, `-`, `@`, tab, carriage return) and properly escapes quotes, commas, and newlines.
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
- **Interactive Filtering, Search & Expand All**: Click summary KPI cards (`Total`, `Valid`, `Invalid`, `Companies`, `LLPs`), filter by notices/duplicates, search by identifier/state/year/error text, or toggle all visible row breakdowns in one click.
- **Interactive Animated Segment Explorer**: Explore every CIN (21-char) and LLPIN (8-char) segment via the interactive anatomy ribbon and auto-playing tour in the **How it works** section (reduced-motion safe).
- **Clipboard & CSV Export**: Paste from clipboard, run with `Ctrl/⌘ + Enter`, jump to search/input with `⌘K` / `Ctrl+K`, copy single identifiers or full TSV results, and download UTF-8 CSV reports.
- **Responsive Design**: Two-column desktop layout with sticky input card, compact tablet layout, and overflow-free mobile card layout.

## Tech Stack

- **React 19** + **TypeScript 5** (strict mode)
- **Vite 6**
- **Tailwind CSS v4**
- **Lucide React**
- **Vitest** (unit tests for parsing, validation, duplicates, and CSV/TSV export)

## Project Structure

```text
public/
├── favicon.png                 # Square cropped FileSure emblem favicon
└── filesure-logo.png           # Official FileSure horizontal logo
src/
├── components/
│   ├── EmptyResultsState.tsx   # Pre-run empty state & example preview
│   ├── FileSureLogo.tsx        # Official FileSure logo component
│   ├── Header.tsx              # FileSure nav bar with Free Tools dropdown
│   ├── Hero.tsx                # Centered hero, pill strip & dual CTAs
│   ├── HowItWorksFooter.tsx    # Interactive animated CIN/LLPIN segment tour
│   ├── InputCard.tsx           # Multiline input, limits, loading state & note
│   ├── ResultDetailPanel.tsx   # Expandable CIN/LLPIN breakdown + copy button
│   ├── ResultsCard.tsx         # KPIs, search, expand-all, table/cards & export
│   └── SummaryCards.tsx        # Clickable filter KPI strip
├── types/
│   └── identifier.ts           # Strict TypeScript interfaces & types
├── utils/
│   ├── csv.ts                  # Formula-safe RFC-4180 CSV & TSV export helpers
│   ├── parser.test.ts          # Vitest test suite (24 tests)
│   ├── parser.ts               # Core CIN/LLPIN validation, guards & batch parser
│   └── referenceData.ts        # MCA state codes, company types & samples
├── App.tsx                     # Workspace state & keyboard shortcuts
├── index.css                   # FileSure brand theme tokens & animations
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

## Deployment (Vercel)

This project includes a [vercel.json](vercel.json) with SPA fallback rewrites, strict security headers (CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), and optimal cache headers (`immutable` for hashed `/assets/*`, `no-cache, must-revalidate` for `/index.html`).

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import [`codexuttam/filesure`](https://github.com/codexuttam/filesure).
3. Confirm the detected settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. No environment variables are required.
5. Click **Deploy** and update the Live Deployment link at the top of this README with your generated `.vercel.app` URL.

## AI Chat Exports

Original, unedited AI conversation Markdown exports belong in the [`ai-chats/`](ai-chats/) directory.

## License

Built for [FileSure](https://www.filesure.in/).
