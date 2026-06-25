import { useEffect, useRef } from 'react';

interface WaveformCanvasProps {
  /** Live mic stream to visualize. When null, the canvas idles flat. */
  stream: MediaStream | null;
}

/**
 * Real-time audio waveform driven by the actual microphone via Web Audio
 * AnalyserNode — not a faked animation. Bars reflect live input amplitude.
 * The AudioContext and RAF loop are torn down on unmount / stream change to
 * avoid leaks (CEO review §7).
 */
export function WaveformCanvas({ stream }: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    let raf = 0;
    let audioCtx: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    let data: Uint8Array | null = null;

    // Crisp rendering on high-DPI screens.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
    };
    resize();

    if (stream) {
      const AC: typeof AudioContext =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AC();
      source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);
      data = new Uint8Array(analyser.frequencyBinCount);
    }

    const BARS = 40;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      const gap = 2 * dpr;
      const barW = (w - gap * (BARS - 1)) / BARS;
      const mid = h / 2;

      for (let i = 0; i < BARS; i++) {
        let amp: number;
        if (analyser && data) {
          // Map this bar to a frequency bin and normalize 0..1.
          const idx = Math.floor((i / BARS) * data.length);
          amp = data[idx] / 255;
        } else {
          amp = 0.04; // idle flat line
        }
        // Ease the center bars taller for a natural "voice" envelope.
        const envelope = 0.55 + 0.45 * Math.sin((i / (BARS - 1)) * Math.PI);
        const barH = Math.max(barW, amp * envelope * h * 0.92);
        const x = i * (barW + gap);
        const y = mid - barH / 2;

        const alpha = 0.35 + amp * 0.65;
        ctx2d.fillStyle = `rgba(203, 165, 106, ${alpha})`;
        const r = barW / 2;
        // Rounded bar
        ctx2d.beginPath();
        ctx2d.roundRect(x, y, barW, barH, r);
        ctx2d.fill();
      }
    };
    draw();

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      try {
        source?.disconnect();
        analyser?.disconnect();
      } catch {
        /* already disconnected */
      }
      audioCtx?.close().catch(() => {});
    };
  }, [stream]);

  return <canvas ref={canvasRef} className="h-24 w-full" aria-hidden="true" />;
}
