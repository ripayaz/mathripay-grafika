import React, { useState } from 'react';
import { Check, Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'banner';
}

const IOS_BANNER_DISMISS_KEY = 'mathripay_ios_banner_dismissed_until';

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isIOSSafari, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(IOS_BANNER_DISMISS_KEY);
      if (!raw) return false;
      return Number(raw) > Date.now();
    } catch {
      return false;
    }
  });

  const dismissBanner = () => {
    setBannerDismissed(true);
    try {
      // Remind again after 7 days if dismissed
      localStorage.setItem(IOS_BANNER_DISMISS_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    } catch {
      // ignore
    }
  };

  if (isInstalled) {
    return null;
  }

  if (variant === 'banner') {
    if (!isIOS || bannerDismissed) return null;

    return (
      <>
        <div
          data-testid="pwa-ios-banner"
          className="shell-container pb-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent)]/35 bg-[var(--surface)] px-3.5 py-2.5 shadow-xs">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/apple-touch-icon.png"
                alt="Ikon mathripay"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-lg border border-[var(--border)]"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-[var(--ink)]">
                  Pasang mathripay di iPhone / iPad
                </div>
                <div className="truncate text-[11px] text-[var(--muted)]">
                  Buka layar penuh &amp; simulasi tetap jalan saat offline
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
              >
                <Smartphone size={13} />
                Cara Pasang
              </button>
              <button
                type="button"
                aria-label="Tutup banner instalasi iPhone"
                onClick={dismissBanner}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
        {showIOSGuide && (
          <IOSGuideModal isIOSSafari={isIOSSafari} onClose={() => setShowIOSGuide(false)} />
        )}
      </>
    );
  }

  if (isInstallable) {
    if (variant === 'drawer') {
      return (
        <button
          type="button"
          data-testid="pwa-install-btn"
          onClick={() => void install()}
          className="min-h-[44px] flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-2.5 text-sm font-semibold text-[var(--accent)]"
        >
          <Download size={16} />
          Pasang Aplikasi Studio
        </button>
      );
    }

    return (
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => void install()}
        aria-label="Pasang aplikasi mathripay"
        className="touch-target-pill inline-flex h-11 sm:h-9 items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2.5 sm:px-3 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] whitespace-nowrap shrink-0"
      >
        <Download size={14} />
        <span className="hidden sm:inline">Pasang App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === 'drawer' ? (
          <button
            type="button"
            data-testid="pwa-ios-install-btn"
            onClick={() => setShowIOSGuide(true)}
            className="min-h-[44px] flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-3 py-2.5 text-sm font-semibold text-[var(--accent)]"
          >
            <Smartphone size={16} />
            Install di iPhone / iPad
          </button>
        ) : (
          <button
            type="button"
            data-testid="pwa-ios-install-btn"
            onClick={() => setShowIOSGuide(true)}
            aria-label="Cara pasang di iPhone atau iPad"
            className="touch-target-pill inline-flex h-11 sm:h-9 items-center gap-1.5 rounded-lg border border-[var(--accent)]/50 bg-[var(--accent-soft)] px-2.5 sm:px-3 text-xs font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] whitespace-nowrap shrink-0"
          >
            <Smartphone size={14} />
            <span className="hidden sm:inline">iPhone App</span>
          </button>
        )}

        {showIOSGuide && (
          <IOSGuideModal isIOSSafari={isIOSSafari} onClose={() => setShowIOSGuide(false)} />
        )}
      </>
    );
  }

  return null;
};

function IOSGuideModal({
  isIOSSafari,
  onClose,
}: {
  isIOSSafari: boolean;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      className="safe-top safe-bottom safe-inline fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div className="flex w-full justify-center p-3 sm:p-4">
      <div
        className="w-full max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/apple-touch-icon.png"
              alt="Ikon Aplikasi mathripay"
              className="h-12 w-12 rounded-xl border border-[var(--border)] shadow-sm"
            />
            <div>
              <h3 id="ios-install-title" className="font-display text-base font-bold text-[var(--ink)]">
                Install di iPhone / iPad
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Tampilan penuh layar &amp; siap offline di iOS Home Screen
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup panduan iOS"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)] shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {!isIOSSafari && (
          <div className="mt-4 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
            Anda sedang membuka lewat browser non-Safari. Untuk memasang ikon aplikasi di layar utama iPhone, buka tautan ini di{' '}
            <strong className="font-semibold">Safari</strong> atau ketuk tombol Bagikan pada browser iOS 16.4+.
          </div>
        )}

        <ol className="mt-4 space-y-3 text-xs text-[var(--ink)]">
          <li className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[11px] font-bold text-[var(--accent-fg)]">
              1
            </span>
            <div className="leading-relaxed">
              Ketuk ikon <strong className="inline-flex items-center gap-1 text-[var(--accent)]"><Share size={13} /> Bagikan (Share)</strong> di bilah bawah Safari (atau kanan atas pada iPad).
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[11px] font-bold text-[var(--accent-fg)]">
              2
            </span>
            <div className="leading-relaxed">
              Gulir ke bawah lalu pilih{' '}
              <strong className="inline-flex items-center gap-1 text-[var(--ink)]">
                <PlusSquare size={13} className="text-[var(--accent)]" /> Tambah ke Layar Utama
              </strong>{' '}
              (<em>Add to Home Screen</em>).
            </div>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[11px] font-bold text-[var(--accent-fg)]">
              3
            </span>
            <div className="leading-relaxed">
              Ketuk <strong className="inline-flex items-center gap-1 text-[var(--ink)]"><Check size={13} className="text-emerald-400" /> Tambah</strong> — ikon <span className="font-mono font-semibold text-[var(--accent)]">mathripay</span> siap diluncurkan langsung dari Layar Utama iPhone Anda.
            </div>
          </li>
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[44px] w-full rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
        >
          Mengerti
        </button>
      </div>
      </div>
    </div>
  );
}
