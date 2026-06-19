import { useCallback, useState } from 'react';
import { translateAudio, ApiClientError } from './api/client';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { RecordButton } from './components/RecordButton';
import { ResultCard } from './components/ResultCard';
import { CulturalNote } from './components/CulturalNote';
import { LoadingState } from './components/LoadingState';
import { ErrorBanner } from './components/ErrorBanner';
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

  const displayError = error ?? micError;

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
      setError('No audio was captured. Please try recording again.');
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
        setError('Could not reach the server. Please check your connection and try again.');
      }
    }
  }, [appState, isRecording, startRecording, stopRecording]);

  const statusText =
    appState === 'recording'
      ? 'Recording… tap to stop'
      : appState === 'processing'
        ? 'Processing your words…'
        : appState === 'success'
          ? 'Tap to translate again'
          : 'Tap and speak in Spanish';

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(232,168,124,0.08)_0%,_transparent_60%)]"
        aria-hidden="true"
      />

      <main className="relative mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-8 pt-12 safe-bottom sm:px-6 sm:pt-16">
        <header className="mb-10 text-center sm:mb-14">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-accent">
            Real-time translation
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Voz
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Speak naturally — slang, idioms, and all.
            <br />
            Culturally-aware English, instantly.
          </p>
        </header>

        <section
          className="flex flex-1 flex-col items-center"
          aria-label="Translation recorder"
        >
          {displayError && appState !== 'processing' && (
            <div className="mb-6 w-full">
              <ErrorBanner
                message={displayError}
                onDismiss={() => {
                  setError(null);
                  clearMicError();
                }}
              />
            </div>
          )}

          <div className="flex flex-1 flex-col items-center justify-center py-6">
            <RecordButton
              isRecording={isRecording}
              isProcessing={appState === 'processing'}
              onToggle={handleToggle}
            />

            <p
              className="mt-8 text-center text-sm text-ink-muted transition-opacity duration-300 sm:text-base"
              aria-live="polite"
            >
              {statusText}
            </p>

            {appState === 'processing' && (
              <div className="mt-6 w-full">
                <LoadingState />
              </div>
            )}
          </div>

          {appState === 'success' && result && (
            <div className="w-full space-y-4 pb-4">
              <ResultCard
                label="What you said"
                content={result.transcription}
                variant="source"
                delay={0}
              />
              <ResultCard
                label="In English"
                content={result.translation}
                variant="translation"
                delay={100}
              />
              {result.culturalNotes && (
                <CulturalNote note={result.culturalNotes} />
              )}
            </div>
          )}
        </section>

        <footer className="mt-auto pt-6 text-center">
          <p className="text-xs text-ink-faint">
            Powered by Whisper &amp; Claude
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
