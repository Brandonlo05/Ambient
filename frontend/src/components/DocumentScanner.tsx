import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, FileText, Loader2, ScanText, Upload, Volume2, VolumeX, X } from 'lucide-react';
import { analyzeDocument, ApiClientError } from '../api/client';
import { useSpeech } from '../hooks/useSpeech';
import { useI18n } from '../i18n';
import type { DocumentResponse, LangCode } from '../types/api.types';

interface DocumentScannerProps {
  open: boolean;
  onClose: () => void;
}

type ScanPhase = 'idle' | 'analyzing' | 'result' | 'error';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';

// The Advocate always answers in Spanish: the panels ("Lo que dice", "Tu
// próximo paso") are Spanish and the brief is an empowering Spanish action
// plan — independent of the UI-chrome language toggle.
const OUTPUT_LANG: LangCode = 'es';

/**
 * Document Advocate — photograph an official letter (school notice, government
 * form, bill) and get, side by side: a plain-language translation ("Lo que
 * dice") and a confident, step-by-step action plan ("Tu próximo paso"). REAL:
 * the image goes to Claude vision. The camera path is an honestly-labeled stub;
 * image upload is fully live. Guidance, not legal advice.
 */
export function DocumentScanner({ open, onClose }: DocumentScannerProps) {
  const { t } = useI18n();
  const { speak, stop: stopSpeech, muted, toggleMuted } = useSpeech();

  const [phase, setPhase] = useState<ScanPhase>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<DocumentResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cameraNote, setCameraNote] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setPhase('idle');
    setFile(null);
    setResult(null);
    setErrorMsg(null);
    setCameraNote(false);
    setPreviewUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  }, []);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  // Revoke any object URL on unmount.
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const acceptFile = useCallback((f: File) => {
    if (!f.type.startsWith('image/')) {
      setErrorMsg('Please choose an image (JPEG, PNG, WEBP, or GIF).');
      setPhase('error');
      return;
    }
    if (f.size > MAX_BYTES) {
      setErrorMsg('That image is over 5 MB. Please use a smaller photo.');
      setPhase('error');
      return;
    }
    setErrorMsg(null);
    setPhase('idle');
    setFile(f);
    setPreviewUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return URL.createObjectURL(f);
    });
  }, []);

  const onAnalyze = useCallback(async () => {
    if (!file) return;
    setPhase('analyzing');
    try {
      const res = await analyzeDocument(file, OUTPUT_LANG);
      setResult(res);
      setPhase('result');
    } catch (err) {
      setPhase('error');
      setErrorMsg(err instanceof ApiClientError ? err.message : t('errNetwork'));
    }
  }, [file, t]);

  const readAloud = useCallback(() => {
    if (!result) return;
    speak({
      sourceLang: OUTPUT_LANG,
      targetLang: OUTPUT_LANG,
      transcription: '',
      translation: result.plainTranslation,
    });
  }, [result, speak]);

  const handleClose = useCallback(() => {
    stopSpeech();
    onClose();
  }, [stopSpeech, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-obsidian" role="dialog" aria-modal="true" aria-label={t('scanTitle')}>
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/5 bg-neutral-950/40 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <ScanText className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold text-ink">{t('scanTitle')}</span>
        </div>
        <div className="flex items-center gap-1">
          {phase === 'result' && (
            <button
              type="button"
              onClick={muted ? toggleMuted : readAloud}
              aria-label={muted ? 'Unmute' : 'Read aloud'}
              className={`rounded-full p-1.5 transition-colors ${muted ? 'text-ink-faint' : 'text-accent'} hover:text-ink`}
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
          )}
          <button type="button" onClick={handleClose} aria-label={t('callClose')} className="rounded-full p-1.5 text-ink-faint hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {phase !== 'result' ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex w-full max-w-md flex-col gap-4"
            >
              <p className="text-center text-sm leading-relaxed text-ink-muted">{t('scanPitch')}</p>

              {/* Drop zone / preview */}
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) acceptFile(f);
                }}
                className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/[0.12] bg-neutral-950/40 p-6 text-center backdrop-blur-xl transition-colors hover:border-accent/40"
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="Document preview" className="max-h-56 rounded-2xl object-contain" />
                ) : (
                  <>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                      <Upload className="h-6 w-6" />
                    </span>
                    <span className="text-sm font-semibold text-ink">{t('scanUpload')}</span>
                    <span className="text-[11px] text-ink-faint">JPEG · PNG · WEBP · ≤ 5 MB</span>
                  </>
                )}
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) acceptFile(f);
                  }}
                />
              </label>

              {/* Honest camera stub */}
              <button
                type="button"
                onClick={() => setCameraNote(true)}
                className="flex items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                <Camera className="h-4 w-4" />
                {t('scanCamera')}
              </button>
              {cameraNote && (
                <p className="text-center text-[11px] text-ink-faint">{t('scanCameraSoon')}</p>
              )}

              {phase === 'error' && errorMsg && (
                <p role="alert" className="rounded-2xl border border-listen/30 bg-listen/[0.08] px-4 py-3 text-center text-sm text-ink">
                  {errorMsg}
                </p>
              )}

              {file && phase !== 'analyzing' && (
                <button
                  type="button"
                  onClick={onAnalyze}
                  className="min-h-[56px] rounded-2xl bg-accent text-base font-bold text-obsidian shadow-button transition-transform active:scale-[0.98]"
                >
                  {t('scanAnalyze')}
                </button>
              )}

              {phase === 'analyzing' && (
                <div className="flex flex-col items-center gap-3 py-4" role="status" aria-live="polite">
                  <Loader2 className="h-9 w-9 animate-spin text-accent" />
                  <p className="text-sm text-ink-muted">{t('scanAnalyzing')}</p>
                </div>
              )}
            </motion.div>
          ) : (
            result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto w-full max-w-3xl"
              >
                <p className="mb-3 text-center text-xs uppercase tracking-[0.18em] text-ink-faint">{result.docKind}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Panel 1 — Lo que dice */}
                  <section className="rounded-3xl border border-white/[0.08] bg-neutral-950/40 p-5 backdrop-blur-xl">
                    <div className="mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-ink-muted" />
                      <h2 className="text-sm font-bold uppercase tracking-wide text-ink-muted">Lo que dice</h2>
                    </div>
                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">{result.plainTranslation}</p>
                  </section>

                  {/* Panel 2 — Tu próximo paso */}
                  <section className="rounded-3xl border border-accent/20 bg-accent/[0.05] p-5 backdrop-blur-xl">
                    <div className="mb-3">
                      <h2 className="text-sm font-bold uppercase tracking-wide text-accent">Tu próximo paso</h2>
                      <p className="text-[11px] text-ink-faint">Recommended Action Plan</p>
                    </div>
                    {result.actionPlan.length > 0 ? (
                      <ol className="space-y-3">
                        {result.actionPlan.map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-obsidian">
                              {i + 1}
                            </span>
                            <span className="text-[14px] leading-relaxed text-ink">{step}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sm text-ink-muted">—</p>
                    )}
                  </section>
                </div>

                <p className="mt-4 text-center text-[11px] text-ink-faint">
                  {t('scanDisclaimer')}
                </p>

                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={reset}
                    className="min-h-[48px] rounded-2xl border border-white/10 bg-white/[0.04] px-6 text-sm font-semibold text-ink transition-colors hover:text-ink"
                  >
                    {t('scanAnother')}
                  </button>
                </div>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
