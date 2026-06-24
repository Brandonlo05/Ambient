import { useCallback, useEffect, useRef, useState } from 'react';
import { translateAudio, ApiClientError } from './api/client';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { RecordButton } from './components/RecordButton';
import { ResultCard } from './components/ResultCard';
import { CulturalNote } from './components/CulturalNote';
import { LoadingState } from './components/LoadingState';
import { ErrorBanner } from './components/ErrorBanner';
import { StatusGuide } from './components/StatusGuide';
import { StatusMessage } from './components/StatusMessage';
import type { AppState, TranslationResult } from './types/api.types';

function App() {
  const {
    isRecording,
    startRecording,
    stopRecording,
    error: micError,
    clearError: clearMicError,
  } = useAudioRecorder();

  const [appState, setAppState] = useState<AppState>('idle');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resultsRef = useRef<HTMLDivElement>(null);
  const displayError = error ?? micError;

  useEffect(() => {
    if (micError && appState === 'recording') {
      setAppState('error');
    }
  }, [micError, appState]);

  const handleToggle = useCallback(async () => {
    if (appState === 'processing') return;

    if (!isRecording) {
      setError(null);
      setResult(null);
      setAppState('recording');
      await startRecording();
      return;
    }

    setAppState('processing');
    const blob = await stopRecording();

    if (!blob) {
      setAppState('error');
      setError('We didn\'t hear anything. Please try speaking a little louder.');
      return;
    }

    try {
      const response = await translateAudio(blob);
      setResult(response);
      setAppState('success');
    } catch (err) {
      setAppState('error');
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('We couldn\'t connect right now. Please check your internet and try again.');
      }
    }
  }, [appState, isRecording, startRecording, stopRecording]);

  useEffect(() => {
    if (appState === 'success' && resultsRef.current) {
      const timer = setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [appState, result]);

  const showResults = appState === 'success' && result;
  const effectiveState: AppState = displayError && appState !== 'processing' ? 'error' : appState;

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(184,92,56,0.07)_0%,_transparent_55%)]"
        aria-hidden="true"
      />

      <main className="relative mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-10 pt-6 safe-bottom safe-top sm:px-7 sm:pt-10">
        <header className="mb-8 text-center sm:mb-10">
          <h1 className="font-display text-[2rem] font-semibold tracking-tight text-ink sm:text-4xl">
            Voz
          </h1>
          <p className="mx-auto mt-3 max-w-xs text-base leading-relaxed text-ink-muted sm:max-w-sm sm:text-lg">
            Speak in Spanish. Read it in clear, natural English.
          </p>
        </header>

        <div className="mb-8 sm:mb-10">
          <StatusGuide state={effectiveState} />
        </div>

        <section
          className="flex flex-1 flex-col"
          aria-label="Voice translator"
        >
          {displayError && appState !== 'processing' && (
            <div className="mb-8 w-full">
              <ErrorBanner
                message={displayError}
                onDismiss={() => {
                  setError(null);
                  clearMicError();
                  if (appState === 'error') setAppState('idle');
                }}
              />
            </div>
          )}

          <div
            className={`
              flex flex-col items-center transition-all duration-500 ease-gentle
              ${showResults ? 'py-4' : 'flex-1 justify-center py-8 sm:py-10'}
            `}
          >
            <div className="mb-10 w-full sm:mb-12">
              <StatusMessage state={effectiveState} />
            </div>

            <RecordButton
              isRecording={isRecording}
              isProcessing={appState === 'processing'}
              onToggle={handleToggle}
            />

            {appState === 'processing' && (
              <div className="mt-10 w-full max-w-sm">
                <LoadingState />
              </div>
            )}
          </div>

          {showResults && (
            <div
              ref={resultsRef}
              className="w-full space-y-5 pb-6"
              aria-label="Your translation results"
            >
              <ResultCard
                label="What you said (Spanish)"
                content={result.transcription}
                variant="source"
                delay={0}
              />
              <ResultCard
                label="In English"
                content={result.translation}
                variant="translation"
                delay={120}
              />
              {result.culturalNotes && (
                <CulturalNote note={result.culturalNotes} />
              )}
            </div>
          )}
        </section>

        <footer className="mt-auto pt-8 text-center">
          <p className="text-sm text-ink-faint sm:text-base">
            Your voice stays private. Nothing is saved.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
