import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Crown, ExternalLink } from 'lucide-react';
import {
  DEFAULT_AFFILIATES,
  type AffiliateItem,
  type PublicMonetizationConfig,
} from '../data/monetization';

const FALLBACK_CONFIG: PublicMonetizationConfig = {
  adsEnabled: true,
  adsenseClientId: (import.meta.env.VITE_ADSENSE_CLIENT_ID || '').trim(),
  affiliateEnabled: true,
  paymentProvider: 'qris_hybrid',
  midtransIsProduction: false,
  midtransClientKey: '',
  qrisMerchantName: 'mathripay.grafika Studio',
  qrisNmid: '',
  qrisImageUrl: '',
  qrisPayload: '',
  bankName: 'Bank Mandiri',
  bankAccountNumber: '1560022485165',
  bankAccountHolder: 'Ahmad Rifai',
  ewalletInfo: '',
  bankTransferInfo:
    'Transfer langsung ke Bank Mandiri No. Rek 1560022485165 a.n. Ahmad Rifai (QRIS belum tersedia).',
  ownerWhatsapp: '',
  externalProLink: '',
  externalBundleLink: '',
  donationLink: '',
  affiliates: DEFAULT_AFFILIATES,
  serverGateways: {
    midtransConfigured: false,
    xenditConfigured: false,
    mayarConfigured: false,
  },
};

let cachedConfig: PublicMonetizationConfig | null = null;
let inflightPromise: Promise<PublicMonetizationConfig> | null = null;

export function clearMonetizationConfigCache() {
  cachedConfig = null;
  inflightPromise = null;
}

export function useMonetizationConfig() {
  const [config, setConfig] = useState<PublicMonetizationConfig>(cachedConfig || FALLBACK_CONFIG);

  useEffect(() => {
    if (cachedConfig) {
      setConfig(cachedConfig);
      return;
    }
    if (!inflightPromise) {
      inflightPromise = fetch('/api/monetization/config')
        .then((r) => (r.ok ? r.json() : FALLBACK_CONFIG))
        .then((data: PublicMonetizationConfig) => {
          cachedConfig = data;
          return data;
        })
        .catch(() => FALLBACK_CONFIG);
    }
    inflightPromise.then((data) => setConfig(data));
  }, []);

  return config;
}

function trackAffiliateClick(itemId: string) {
  try {
    const payload = JSON.stringify({
      itemId,
      sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/',
    });
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/affiliates/click', blob);
      return;
    }
    void fetch('/api/affiliates/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  } catch {
    // ignore tracking errors
  }
}

export function CuratedRecommendations({
  discipline = 'semua',
  compact = false,
  title = 'Rekomendasi Alat, Literatur & Sertifikasi Teknik',
}: {
  discipline?: string;
  compact?: boolean;
  title?: string;
}) {
  const config = useMonetizationConfig();
  const [catFilter, setCatFilter] = useState<'Semua' | AffiliateItem['category']>('Semua');

  const items = useMemo(() => {
    const list = config.affiliates?.length ? config.affiliates : DEFAULT_AFFILIATES;
    const discLower = discipline.toLowerCase();
    const sorted = [...list].sort((a, b) => {
      const aMatch = discLower !== 'semua' && discLower.includes(a.discipline) ? 1 : 0;
      const bMatch = discLower !== 'semua' && discLower.includes(b.discipline) ? 1 : 0;
      return bMatch - aMatch;
    });
    const filtered =
      catFilter === 'Semua' ? sorted : sorted.filter((item) => item.category === catFilter);
    return compact ? filtered.slice(0, 3) : filtered;
  }, [config.affiliates, discipline, catFilter, compact]);

  if (!config.affiliateEnabled || items.length === 0) return null;

  return (
    <section
      aria-label="Rekomendasi alat dan afiliasi terkurasi"
      data-testid="curated-affiliates"
      className="no-print space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Rekomendasi Terkurasi · Tautan Afiliasi Partner
          </div>
          <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
            {title}
          </h2>
        </div>

        {!compact ? (
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
            {(
              ['Semua', 'CAD & CAE', 'Referensi Teknik', 'Perangkat Hitung', 'Sertifikasi Profesi'] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  catFilter === cat
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <Link
            to="/layanan#rekomendasi"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
          >
            Lihat Layanan Pro &amp; Template
            <ArrowUpRight size={13} />
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="studio-panel flex flex-col justify-between p-5 transition-colors hover:border-[var(--accent)]"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--muted)]">
                <span className="font-semibold text-[var(--accent)]">{item.category}</span>
                <span aria-hidden="true">·</span>
                <span>{item.partner}</span>
              </div>
              <h3 className="font-display text-base font-bold leading-snug text-[var(--ink)]">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">{item.description}</p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
              <span className="text-[11px] text-[var(--muted)]">
                {item.badgeText || 'Partner Rekomendasi'}
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() => trackAffiliateClick(item.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
              >
                {item.ctaLabel}
                <ExternalLink size={12} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function CuratedAdSlot({
  placement = 'content',
}: {
  placement?: string;
}) {
  const config = useMonetizationConfig();

  useEffect(() => {
    if (!config.adsEnabled || !config.adsenseClientId) return;
    const pubId = config.adsenseClientId;
    if (typeof document === 'undefined') return;
    if (!document.querySelector(`script[data-adsense-client="${pubId}"]`)) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
      script.crossOrigin = 'anonymous';
      script.setAttribute('data-adsense-client', pubId);
      document.head.appendChild(script);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore adblock or duplicate push
    }
  }, [config.adsEnabled, config.adsenseClientId, placement]);

  if (!config.adsEnabled) return null;

  if (config.adsenseClientId) {
    return (
      <aside
        aria-label="Iklan Sponsor"
        data-testid={`ad-slot-${placement}`}
        className="no-print rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/40 p-4 space-y-2"
      >
        <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
          <span>Iklan Terkurasi</span>
          <Link to="/layanan#sponsor" className="hover:text-[var(--ink)]">
            Pasang Sponsor Teknis
          </Link>
        </div>
        <ins
          className="adsbygoogle block min-h-[90px] w-full overflow-hidden rounded-lg"
          style={{ display: 'block' }}
          data-ad-client={config.adsenseClientId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label="Penawaran Sponsor dan Layanan Pro"
      data-testid={`sponsor-slot-${placement}`}
      className="no-print studio-panel flex flex-col justify-between gap-4 p-4 sm:p-5 sm:flex-row sm:items-center"
    >
      <div className="space-y-1">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          Paket Insinyur Pro &amp; Template Excel Teknik
        </div>
        <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
          Butuh ekspor PDF dengan kop perusahaan, 12 template Excel siap pakai, atau slot sponsor vendor teknik di halaman ini?
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Link
          to="/layanan"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 whitespace-nowrap"
        >
          <Crown size={13} />
          Lihat Paket &amp; Pembayaran
        </Link>
      </div>
    </aside>
  );
}
