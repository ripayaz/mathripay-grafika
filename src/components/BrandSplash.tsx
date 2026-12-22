import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GEAR_PATH, SINE_AREA_PATH, SINE_PATH } from './BrandLogo';

const SPLASH_DURATION_MS = 6500;
const CRAWLER_UA_PATTERN =
  /Googlebot|bingbot|Baiduspider|DuckDuckBot|Slurp|YandexBot|Applebot|facebookexternalhit|Twitterbot|WhatsApp/i;

function shouldShowInitialSplash(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname !== '/') return false;
  if (typeof navigator !== 'undefined' && CRAWLER_UA_PATTERN.test(navigator.userAgent)) {
    return false;
  }
  return true;
}

export default function BrandSplash() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(shouldShowInitialSplash);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.mgMounted = '1';
    const bootSplash = document.getElementById('mg-boot-splash');
    if (bootSplash) {
      bootSplash.remove();
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const autoTimer = window.setTimeout(
      dismiss,
      prefersReducedMotion ? 3500 : SPLASH_DURATION_MS,
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        dismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, dismiss, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="brand-splash"
          role="dialog"
          aria-modal="true"
          aria-label="Pembuka mathripay.grafika"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: prefersReducedMotion ? 0 : -14,
            transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
          }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-x-hidden overflow-y-auto bg-[#edf2f7] text-[var(--ink)] dark:bg-[#060a13] safe-top safe-bottom safe-inline select-none cursor-pointer"
        >
          {/* Architectural blueprint grid with soft radial vignette */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern
                id="splash-grid-minor"
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="var(--ink)"
                  strokeOpacity="0.045"
                  strokeWidth="0.75"
                />
              </pattern>
              <pattern
                id="splash-grid-major"
                width="128"
                height="128"
                patternUnits="userSpaceOnUse"
              >
                <rect width="128" height="128" fill="url(#splash-grid-minor)" />
                <path
                  d="M 128 0 L 0 0 0 128"
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id="splash-grid-fade" cx="50%" cy="48%" r="64%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.55" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <mask id="splash-grid-mask">
                <rect width="100%" height="100%" fill="url(#splash-grid-fade)" />
              </mask>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="url(#splash-grid-major)"
              mask="url(#splash-grid-mask)"
            />
          </svg>

          {/* Subtle ambient sky glow behind the center plate */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] opacity-[0.07] blur-[90px] dark:opacity-[0.11]"
          />

          {/* Decorative precision harmonic waves sweeping behind the card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden opacity-75"
          >
            <motion.svg
              viewBox="0 0 1600 180"
              fill="none"
              className="h-36 w-[200%] max-w-none sm:h-44"
              animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 16, ease: 'linear', repeat: Infinity }
              }
            >
              <path
                d="M 0 90 Q 100 22 200 90 T 400 90 T 600 90 T 800 90 T 1000 90 T 1200 90 T 1400 90 T 1600 90"
                stroke="var(--accent)"
                strokeOpacity="0.22"
                strokeWidth="1.5"
              />
              <path
                d="M 0 90 Q 100 144 200 90 T 400 90 T 600 90 T 800 90 T 1000 90 T 1200 90 T 1400 90 T 1600 90"
                stroke="var(--warning)"
                strokeOpacity="0.18"
                strokeWidth="1.25"
                strokeDasharray="6 6"
              />
            </motion.svg>
          </div>

          {/* Outer registration corner marks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-4 sm:inset-7">
            <span className="absolute left-0 top-0 h-4 w-4 border-l-[1.5px] border-t-[1.5px] border-[var(--accent)]/40" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r-[1.5px] border-t-[1.5px] border-[var(--accent)]/40" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b-[1.5px] border-l-[1.5px] border-[var(--accent)]/40" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b-[1.5px] border-r-[1.5px] border-[var(--accent)]/40" />
          </div>

          {/* Top quiet header */}
          <div className="relative z-10 flex w-full justify-center px-4 pt-6 sm:pt-8">
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">
              Laboratorium Virtual Interaktif
            </p>
          </div>

          {/* Center architectural Studio Plate */}
          <div className="relative z-10 mx-auto flex w-full max-w-[33rem] flex-col items-center px-4 py-6 sm:px-6">
            <div
              onClick={(event) => event.stopPropagation()}
              className="relative w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-[0_24px_60px_-28px_rgba(15,23,42,0.22)] dark:shadow-[0_28px_72px_-24px_rgba(0,0,0,0.72)] cursor-default"
            >
              {/* Calibrated precision top rail */}
              <div
                aria-hidden="true"
                className="h-[3px] w-full bg-gradient-to-r from-[var(--accent)] via-[var(--accent)] to-[var(--warning)]"
              />

              <div className="flex flex-col items-center px-6 pb-8 pt-8 text-center sm:px-10 sm:pb-9 sm:pt-9">
                {/* Animated signature gear + sine wave emblem */}
                <div className="relative mb-5 h-22 w-22 sm:mb-6 sm:h-24 sm:w-24">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-[1.5rem] border border-[var(--border)] bg-[var(--accent-soft)]/55"
                  />
                  <div className="relative h-full w-full overflow-hidden rounded-[1.15rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-sm">
                    <motion.svg
                      viewBox="0 0 40 40"
                      fill="none"
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full"
                      animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : { duration: 24, ease: 'linear', repeat: Infinity }
                      }
                    >
                      <path
                        d={GEAR_PATH}
                        fill="var(--warning)"
                        fillOpacity="0.22"
                        stroke="var(--warning)"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </motion.svg>

                    <svg
                      viewBox="0 0 40 40"
                      fill="none"
                      role="img"
                      aria-label="Simbol roda gigi dan gelombang sinus mathripay.grafika"
                      className="relative h-full w-full"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="8.2"
                        fill="var(--surface)"
                        stroke="var(--warning)"
                        strokeOpacity="0.9"
                        strokeWidth="1.25"
                      />
                      <line
                        x1="6.5"
                        y1="20"
                        x2="33.5"
                        y2="20"
                        stroke="var(--border-strong)"
                        strokeWidth="0.95"
                      />
                      <path d={SINE_AREA_PATH} fill="var(--accent-soft)" />
                      <path
                        d={SINE_PATH}
                        stroke="var(--surface)"
                        strokeWidth="4.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <motion.path
                        d={SINE_PATH}
                        stroke="var(--accent)"
                        strokeWidth="2.45"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r="1.75"
                        fill="var(--surface)"
                        stroke="var(--ink)"
                        strokeWidth="1.15"
                      />
                    </svg>
                  </div>
                </div>

                {/* Wordmark */}
                <p className="font-display text-[1.95rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-[var(--ink)] sm:text-[2.6rem]">
                  mathripay<span className="text-[var(--accent)]">.grafika</span>
                </p>

                {/* Discipline subtitle */}
                <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)] sm:text-[14.5px]">
                  Studio Simulasi Sains &amp; Rekayasa Teknik
                </p>

                {/* Crisp synopsis */}
                <p className="mt-5 max-w-[44ch] text-[14.5px] leading-[1.68] text-[var(--muted)] balance sm:text-[15.5px]">
                  Visualisasi interaktif untuk{' '}
                  <span className="font-semibold text-[var(--ink)]">
                    Matematika, Fisika, Kimia &amp; Rekayasa Teknik
                  </span>{' '}
                  — mengubah persamaan abstrak menjadi simulasi nyata yang dapat diuji, diukur,
                  dan dipahami secara langsung.
                </p>

                {/* Framed hairline-divided 3-column metrics */}
                <div className="mt-6 grid w-full grid-cols-3 divide-x divide-[var(--border)] border-y border-[var(--border)] py-3.5 text-center sm:mt-7 sm:py-4">
                  <div className="px-2">
                    <p className="font-display text-[1.15rem] font-bold leading-none tracking-tight text-[var(--ink)] tabular-nums sm:text-[1.3rem]">
                      130
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium leading-tight text-[var(--muted)] sm:text-xs">
                      Lab Simulasi
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="font-display text-[1.15rem] font-bold leading-none tracking-tight text-[var(--ink)] tabular-nums sm:text-[1.3rem]">
                      260
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium leading-tight text-[var(--muted)] sm:text-xs">
                      Studi Kasus
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="font-display text-[1.15rem] font-bold leading-none tracking-tight text-[var(--ink)] tabular-nums sm:text-[1.3rem]">
                      304
                    </p>
                    <p className="mt-1.5 text-[11px] font-medium leading-tight text-[var(--muted)] sm:text-xs">
                      Soal SI
                    </p>
                  </div>
                </div>

                {/* Circular loading spinner + crisp primary CTA */}
                <div className="mt-6 flex w-full flex-col items-center gap-4 sm:mt-7">
                  <div
                    className="inline-flex items-center gap-2.5"
                    role="status"
                    aria-live="polite"
                  >
                    <span
                      aria-hidden="true"
                      className="h-5 w-5 animate-spin rounded-full border-[2.5px] border-[var(--border-strong)] border-t-[var(--accent)]"
                    />
                    <span className="text-[13px] font-medium text-[var(--muted)]">
                      Memuat studio…
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={dismiss}
                    className="inline-flex min-h-[46px] w-full max-w-[240px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-6 text-sm font-semibold text-[var(--accent-fg)] shadow-sm transition-opacity hover:opacity-92 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
                  >
                    <span>Masuk ke Studio</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Creator signature anchored cleanly */}
          <footer className="relative z-10 flex w-full items-center justify-center px-4 pb-6 text-xs font-medium text-[var(--muted)] sm:pb-8">
            <span>Dirancang oleh Ahmad Rifai · Mechanical Engineer</span>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
