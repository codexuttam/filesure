import { useEffect, useMemo, useRef, useState } from 'react';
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
  const [isChecking, setIsChecking] = useState(false);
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

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsSearchRef = useRef<HTMLInputElement>(null);

  const liveCount = useMemo(() => countIdentifiers(inputText), [inputText]);
  const liveLimitError = useMemo(() => validateInputLimits(inputText), [inputText]);

  function focusSearchOrInput() {
    if (hasChecked && resultsSearchRef.current) {
      resultsSearchRef.current.focus();
      resultsSearchRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focusSearchOrInput();
      }
    }
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  });

  function runCheck(text: string) {
    if (validateInputLimits(text)) {
      return;
    }
    setIsChecking(true);
    setPasteError(null);
    window.setTimeout(() => {
      const parsed = parseBatch(text);
      if (!parsed.limitError) {
        setResults(parsed.results);
        setSummary(parsed.summary);
        setHasChecked(true);
      }
      setIsChecking(false);
    }, 120);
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
    document.getElementById('checker')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    <div className="flex min-h-screen flex-col bg-[#FAF9FB]">
      <Header onFocusSearch={focusSearchOrInput} />

      <main className="flex-1">
        <Hero onTrySample={handleUseSample} />

        <section
          id="checker"
          aria-label="CIN and LLPIN checker workspace"
          className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
            {/* Left column: Input card */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
              <InputCard
                textareaRef={textareaRef}
                value={inputText}
                count={liveCount}
                pasteError={pasteError}
                limitError={liveLimitError}
                isChecking={isChecking}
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
                <ResultsCard
                  searchInputRef={resultsSearchRef}
                  results={results}
                  summary={summary}
                />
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
