import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InputCard } from './components/InputCard';
import { EmptyResultsState } from './components/EmptyResultsState';
import { ResultsCard } from './components/ResultsCard';
import { HowItWorksFooter } from './components/HowItWorksFooter';
import { countIdentifiers, parseBatch, validateInputLimits } from './utils/parser';
import { SAMPLE_IDENTIFIERS } from './utils/referenceData';
import type { BatchSummary, ParsedIdentifierResult } from './types/identifier';

export function App() {
  const [inputText, setInputText] = useState('');
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [hasChecked, setHasChecked] = useState(false);
  const [results, setResults] = useState<ParsedIdentifierResult[]>([]);
  const [summary, setSummary] = useState<BatchSummary>({
    total: 0,
    valid: 0,
    invalid: 0,
    companies: 0,
    llps: 0,
    warnings: 0,
    duplicates: 0,
  });

  const liveCount = useMemo(() => countIdentifiers(inputText), [inputText]);
  const liveLimitError = useMemo(() => validateInputLimits(inputText), [inputText]);

  function runCheck(text: string) {
    const parsed = parseBatch(text);
    if (parsed.limitError) {
      // Never silently truncate or show partial results when limits are exceeded
      return;
    }
    setResults(parsed.results);
    setSummary(parsed.summary);
    setHasChecked(true);
    setPasteError(null);
  }

  function handleSubmit() {
    if (liveCount === 0 || liveLimitError) return;
    runCheck(inputText);
  }

  async function handlePaste() {
    setPasteError(null);
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setPasteError('Clipboard is empty. Copy one or more CINs/LLPINs and try again.');
        return;
      }
      setInputText((prev) => (prev.trim() ? `${prev.trimEnd()}\n${text.trim()}` : text.trim()));
    } catch {
      setPasteError(
        'Clipboard access was blocked by your browser. Please paste directly using Ctrl/⌘ + V.'
      );
    }
  }

  function handleUseSample() {
    const sample = SAMPLE_IDENTIFIERS.join('\n');
    setInputText(sample);
    setPasteError(null);
    runCheck(sample);
  }

  function handleClear() {
    setInputText('');
    setPasteError(null);
    setHasChecked(false);
    setResults([]);
    setSummary({
      total: 0,
      valid: 0,
      invalid: 0,
      companies: 0,
      llps: 0,
      warnings: 0,
      duplicates: 0,
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F5]">
      <Header />

      <main className="flex-1">
        <Hero />

        <section
          id="checker"
          aria-label="CIN and LLPIN checker workspace"
          className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
            {/* Left column: Input card */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
              <InputCard
                value={inputText}
                count={liveCount}
                pasteError={pasteError}
                limitError={liveLimitError}
                onChange={(next) => {
                  setInputText(next);
                  if (pasteError) setPasteError(null);
                }}
                onPaste={handlePaste}
                onUseSample={handleUseSample}
                onClear={handleClear}
                onSubmit={handleSubmit}
              />
            </div>

            {/* Right column: Results card or Empty state */}
            <div className="min-w-0 lg:col-span-7 xl:col-span-8">
              {hasChecked ? (
                <ResultsCard results={results} summary={summary} />
              ) : (
                <EmptyResultsState onTrySample={handleUseSample} />
              )}
            </div>
          </div>
        </section>
      </main>

      <HowItWorksFooter />
    </div>
  );
}

export default App;
