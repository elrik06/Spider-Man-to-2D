import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import elrikChibiImg from '../assets/images/elrik_chibi.jpg';
import { audioEngine } from '../game/audio';

export const ELRIK_YOUTUBE_URL = 'https://www.youtube.com/@LachainedElrik';
export const ELRIK_AVATAR_URL = elrikChibiImg;

const INTRO_DURATION_MS = 6500;

interface Sparkle {
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
}

const SPARKLES: Sparkle[] = [
  { left: '10%', top: '18%', size: 6, delay: '0s', duration: '2.6s', color: '#fde68a' },
  { left: '22%', top: '72%', size: 5, delay: '0.7s', duration: '3.1s', color: '#fbbf24' },
  { left: '16%', top: '44%', size: 4, delay: '1.3s', duration: '2.4s', color: '#fef3c7' },
  { left: '30%', top: '14%', size: 5, delay: '0.4s', duration: '2.9s', color: '#fcd34d' },
  { left: '38%', top: '82%', size: 6, delay: '1.1s', duration: '3.3s', color: '#fde68a' },
  { left: '62%', top: '16%', size: 5, delay: '0.2s', duration: '2.7s', color: '#fbbf24' },
  { left: '72%', top: '26%', size: 7, delay: '0.9s', duration: '3.0s', color: '#fef3c7' },
  { left: '84%', top: '20%', size: 5, delay: '1.5s', duration: '2.5s', color: '#fcd34d' },
  { left: '88%', top: '52%', size: 6, delay: '0.5s', duration: '2.8s', color: '#fde68a' },
  { left: '78%', top: '76%', size: 5, delay: '1.2s', duration: '3.2s', color: '#fbbf24' },
  { left: '66%', top: '84%', size: 4, delay: '0.8s', duration: '2.6s', color: '#fef3c7' },
  { left: '12%', top: '82%', size: 5, delay: '1.6s', duration: '2.9s', color: '#fcd34d' },
  { left: '26%', top: '34%', size: 4, delay: '1.9s', duration: '2.3s', color: '#ffffff' },
  { left: '76%', top: '42%', size: 4, delay: '0.3s', duration: '2.7s', color: '#ffffff' },
  { left: '48%', top: '10%', size: 6, delay: '1.0s', duration: '3.0s', color: '#fbbf24' },
  { left: '54%', top: '88%', size: 5, delay: '0.6s', duration: '2.8s', color: '#fde68a' },
];

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

interface ElrikIntroProps {
  onFinish: () => void;
}

export function ElrikIntro({ onFinish }: ElrikIntroProps) {
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const finishedRef = useRef(false);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const handleFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    audioEngine.unlock();
    audioEngine.playUiSelect();
    window.setTimeout(() => {
      onFinish();
    }, 380);
  }, [onFinish]);

  // Smooth auto-advance timer (pauses while hovering action buttons)
  useEffect(() => {
    if (exiting) return;
    let raf = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const dt = now - lastFrameRef.current;
      lastFrameRef.current = now;

      if (!paused) {
        elapsedRef.current += dt;
        const pct = Math.min(100, (elapsedRef.current / INTRO_DURATION_MS) * 100);
        setProgress(pct);
        if (elapsedRef.current >= INTRO_DURATION_MS) {
          handleFinish();
          return;
        }
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      lastFrameRef.current = null;
    };
  }, [paused, exiting, handleFinish]);

  // Keyboard shortcuts to skip/continue
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        e.preventDefault();
        handleFinish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFinish]);

  return (
    <div
      role="dialog"
      aria-label="Intro La Chaîne d'Elrik"
      onClick={handleFinish}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer transition-opacity duration-400 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #1e2240 0%, #0b0f21 48%, #04060d 100%)',
      }}
    >
      {/* Slowly spinning golden sunburst rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[160vmax] h-[160vmax] elrik-sunburst opacity-80"
      />

      {/* Comic halftone texture */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 halftone-overlay" />

      {/* Warm central vignette glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(251, 191, 36, 0.18) 0%, rgba(251, 191, 36, 0.04) 32%, transparent 62%)',
        }}
      />

      {/* Floating twinkling sparkles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SPARKLES.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              backgroundColor: s.color,
              boxShadow: `0 0 ${s.size * 2.5}px ${s.color}`,
              animation: `elrik-twinkle ${s.duration} ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Main animated stage */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-2xl">
        {/* Elrik chibi character medallion */}
        <div className="relative flex items-center justify-center mb-7">
          {/* Expanding pulse rings */}
          <span
            aria-hidden="true"
            className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full border-2 border-amber-300/60 elrik-ring-expand"
          />
          <span
            aria-hidden="true"
            className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full border border-amber-400/40 elrik-ring-expand"
            style={{ animationDelay: '1.05s' }}
          />

          {/* Soft pulsing golden halo */}
          <span
            aria-hidden="true"
            className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-amber-400/25 blur-2xl elrik-halo-pulse"
          />

          {/* Orbiting dashed ring */}
          <span
            aria-hidden="true"
            className="absolute w-48 h-48 sm:w-60 sm:h-60 rounded-full border-2 border-dashed border-amber-300/55 elrik-ring-orbit"
          />

          {/* Pop-in wrapper -> gentle floating bob */}
          <div className="elrik-pop-in">
            <div className="elrik-float relative w-40 h-40 sm:w-52 sm:h-52 rounded-full p-1.5 bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 shadow-[0_0_48px_rgba(251,191,36,0.48)]">
              <div className="w-full h-full rounded-full overflow-hidden bg-white ring-2 ring-slate-950/60">
                <img
                  src={ELRIK_AVATAR_URL}
                  alt="Dessin d'Elrik jouant à la manette"
                  className="w-full h-full object-cover scale-[1.03]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Eyebrow */}
        <p
          className="elrik-fade-up text-sm sm:text-base font-medium tracking-[0.22em] uppercase text-amber-200/90"
          style={{ animationDelay: '0.45s' }}
        >
          Ce jeu vous est offert par
        </p>

        {/* Main display title */}
        <h1
          className="elrik-fade-up elrik-shimmer-text mt-2 font-display text-5xl sm:text-7xl font-extrabold tracking-wide leading-none text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 drop-shadow-[0_6px_22px_rgba(251,191,36,0.4)]"
          style={{ animationDelay: '0.68s' }}
        >
          La Chaîne d’Elrik
        </h1>

        {/* YouTube handle */}
        <p
          className="elrik-fade-up mt-2.5 text-sm sm:text-base font-mono text-slate-300 tracking-tight"
          style={{ animationDelay: '0.88s' }}
        >
          youtube.com/@LachainedElrik
        </p>

        {/* Buttons (stop click propagation so clicking YouTube doesn't just skip prematurely) */}
        <div
          className="elrik-fade-up mt-7 flex flex-wrap items-center justify-center gap-3.5"
          style={{ animationDelay: '1.08s' }}
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <a
            href={ELRIK_YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-95 text-white text-sm sm:text-base font-bold tracking-wide transition-all shadow-[0_10px_28px_rgba(220,38,38,0.45)] hover:shadow-[0_14px_34px_rgba(239,68,68,0.6)] cursor-pointer border border-red-400/40"
          >
            <YouTubeIcon className="w-5 h-5 shrink-0" />
            <span>Voir la chaîne d’Elrik</span>
            <ExternalLink className="w-4 h-4 opacity-80 shrink-0" />
          </a>

          <button
            type="button"
            onClick={handleFinish}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 text-sm sm:text-base font-bold tracking-wide transition-all shadow-[0_10px_26px_rgba(251,191,36,0.3)] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>Jouer</span>
          </button>
        </div>

        {/* Subtle skip hint */}
        <p
          className="elrik-fade-up mt-5 text-xs text-slate-400"
          style={{ animationDelay: '1.3s' }}
        >
          {paused
            ? 'Pause automatique · Clique sur le bouton YouTube ou « Jouer »'
            : 'Clique n’importe où ou appuie sur Entrée / A pour passer'}
        </p>
      </div>

      {/* Auto-advance gold progress bar */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-1 bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-amber-300 via-yellow-400 to-rose-500 transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Compact clickable badge matching the menu style:
 * circular gold-bordered Elrik chibi avatar + "Offert par" / "La Chaîne d'Elrik"
 * linking straight to YouTube.
 */
export function ElrikMenuBadge({ focused = false, onHover }: { focused?: boolean; onHover?: () => void }) {
  return (
    <a
      href={ELRIK_YOUTUBE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={onHover}
      aria-label="Ouvrir La Chaîne d'Elrik sur YouTube"
      className={`group inline-flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-xl bg-slate-950/75 hover:bg-slate-900/90 border border-amber-400/55 hover:border-amber-300 transition-all cursor-pointer comic-shadow backdrop-blur-sm ${
        focused ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-slate-950 scale-[1.02]' : ''
      }`}
    >
      <span className="w-10 h-10 rounded-full overflow-hidden bg-white ring-2 ring-amber-300 shrink-0 transition-transform group-hover:scale-105">
        <img
          src={ELRIK_AVATAR_URL}
          alt="Elrik"
          className="w-full h-full object-cover"
        />
      </span>
      <span className="flex flex-col leading-tight text-left">
        <span className="text-[11px] font-medium text-slate-200/90">Offert par</span>
        <span className="text-sm font-bold text-amber-400 group-hover:text-amber-300 flex items-center gap-1.5">
          <span>La Chaîne d’Elrik</span>
          <YouTubeIcon className="w-3.5 h-3.5 text-red-500 group-hover:text-red-400 shrink-0" />
        </span>
      </span>
    </a>
  );
}
