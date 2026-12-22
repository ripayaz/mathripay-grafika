import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GEAR_PATH, SINE_AREA_PATH, SINE_PATH } from './BrandLogo';

const SPLASH_DURATION_MS = 2900;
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

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const autoTimer = window.setTimeout(
      dismiss,
      prefersReducedMotion ? 1600 : SPLASH_DURATION_MS,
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
            y: prefersReducedMotion ? 0 : -12,
            transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
          }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex min-h-[100dvh] w-full flex-col justify-between overflow-y-auto bg-[var(--bg)] text-[var(--ink)] safe-top safe-bottom safe-inline select-none cursor-pointer"
        >
          {/* Subtle technical coordinate drafting grid masked softly toward the edges */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern
                id="splash-grid-minor"
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 36 0 L 0 0 0 36"
                  fill="none"
                  stroke="var(--border)"
                  strokeOpacity="0.42"
                  strokeWidth="0.75"
                />
              </pattern>
              <pattern
                id="splash-grid-major"
                width="144"
                height="144"
                patternUnits="userSpaceOnUse"
              >
                <rect width="144" height="144" fill="url(#splash-grid-minor)" />
                <path
                  d="M 144 0 L 0 0 0 144"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeOpacity="0.34"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id="splash-grid-fade" cx="50%" cy="46%" r="58%">
                <stop offset="0%" stopColor="white" stopOpacity="0.95" />
                <stop offset="68%" stopColor="white" stopOpacity="0.45" />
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

          {/* Subtle corner registration marks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-5 sm:inset-8">
            <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-[var(--border-strong)] opacity-70" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-[var(--border-strong)] opacity-70" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-[var(--border-strong)] opacity-70" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-[var(--border-strong)] opacity-70" />
          </div>

          {/* Top breathing spacer */}
          <div className="relative z-10 flex w-full justify-center pt-6 sm:pt-8">
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--muted)]"
            >
              Laboratorium Virtual Interaktif
            </motion.p>
          </div>

          {/* Main focal identity composition */}
          <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-6 py-8 text-center">
            {/* Animated signature gear + sine wave emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="relative mb-6 h-24 w-24 sm:mb-7 sm:h-28 sm:w-28"
            >
              {/* Soft outer architectural frame */}
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-[1.75rem] border border-[var(--border)] bg-[var(--accent-soft)]/50"
              />

              {/* Tile base */}
              <div className="relative h-full w-full overflow-hidden rounded-[1.35rem] border border-[var(--border-strong)] bg-[var(--surface)] shadow-sm">
                {/* Rotating gear layer (HTML/SVG wrapper guarantees exact center rotation on all browsers) */}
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
                    fillOpacity="0.2"
                    stroke="var(--warning)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </motion.svg>

                {/* Foreground precision wave & axis layer */}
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
                    strokeOpacity="0.88"
                    strokeWidth="1.25"
                  />
                  <motion.line
                    x1="6.5"
                    y1="20"
                    x2="33.5"
                    y2="20"
                    stroke="var(--border-strong)"
                    strokeWidth="0.95"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: 0.12 }}
                  />
                  <motion.path
                    d={SINE_AREA_PATH}
                    fill="var(--accent-soft)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.55 }}
                  />
                  <motion.path
                    d={SINE_PATH}
                    stroke="var(--surface)"
                    strokeWidth="4.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.95, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d={SINE_PATH}
                    stroke="var(--accent)"
                    strokeWidth="2.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.95, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.circle
                    cx="20"
                    cy="20"
                    r="1.75"
                    fill="var(--surface)"
                    stroke="var(--ink)"
                    strokeWidth="1.15"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>
              </div>
            </motion.div>

            {/* Wordmark */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[2.05rem] font-extrabold leading-[1.08] tracking-[-0.035em] text-[var(--ink)] sm:text-[3.1rem]"
            >
              mathripay<span className="text-[var(--accent)]">.grafika</span>
            </motion.p>

            {/* Quiet discipline label */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 text-sm font-medium text-[var(--muted)] sm:text-[15px]"
            >
              Studio Simulasi Sains &amp; Teknik
            </motion.p>

            {/* Minimal hairline divider */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.48, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="my-5 h-px w-14 origin-center bg-[var(--border-strong)] sm:my-6"
            />

            {/* Synopsis */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[52ch] text-[15px] leading-[1.68] text-[var(--muted)] balance sm:text-[16px]"
            >
              Ruang belajar visual untuk{' '}
              <span className="font-medium text-[var(--ink)]">
                Matematika, Fisika, Kimia, dan Rekayasa Teknik
              </span>{' '}
              — mengubah persamaan abstrak menjadi simulasi interaktif yang dapat diuji,
              diukur, dan dipahami secara langsung.
            </motion.p>

            {/* Unboxed typographic capability strip */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[13px] font-medium text-[var(--muted)] tabular-nums sm:text-sm"
            >
              <span>
                <strong className="font-semibold text-[var(--ink)]">130</strong> Lab Simulasi
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[var(--ink)]">260</strong> Studi Kasus
              </span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">
                ·
              </span>
              <span>
                <strong className="font-semibold text-[var(--ink)]">304</strong> Soal SI
              </span>
            </motion.div>

            {/* Precision hairline progress bar + immediate enter action */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.56, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-col items-center gap-5 sm:mt-9"
            >
              <div
                aria-hidden="true"
                className="h-[2px] w-48 overflow-hidden rounded-full bg-[var(--border)] sm:w-56"
              >
                <motion.div
                  initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.2 : SPLASH_DURATION_MS / 1000,
                    ease: 'linear',
                  }}
                  className="h-full w-full origin-left bg-[var(--accent)]"
                />
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  dismiss();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
              >
                <span>Masuk ke Studio</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </motion.div>
          </div>

          {/* Subtle creator signature anchored at bottom */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.62 }}
            className="relative z-10 flex w-full items-center justify-center pb-6 text-xs text-[var(--muted)] sm:pb-8"
          >
            <span>Ahmad Rifai · Mechanical Engineer</span>
          </motion.footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
