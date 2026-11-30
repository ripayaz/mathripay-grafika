import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Link2,
  QrCode,
  RotateCcw,
} from 'lucide-react';
import { formatIdr } from '../data/monetization';
import { copyTextSafe, shareOrDownloadImage } from '../lib/reportExport';

export interface DynamicPaymentQrProps {
  /** Primary provided payment URL or donation link encoded into the QR code */
  paymentUrl: string;
  /** Optional static QRIS image URL uploaded by owner */
  qrisImageUrl?: string;
  /** Optional EMVCo QRIS raw string payload configured by owner */
  qrisPayload?: string;
  /** Optional display name of merchant / recipient */
  merchantName?: string;
  /** Optional NMID string for QRIS mode */
  nmid?: string;
  /** Optional IDR amount currently selected by the donor */
  amountIdr?: number;
  /** Optional label describing the active donation tier / package */
  itemLabel?: string;
  /** QR square size in CSS pixels */
  size?: number;
  /** Allows toggling a compact URL input to test or override the payment link live */
  allowCustomUrlInput?: boolean;
}

function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export default function DynamicPaymentQr({
  paymentUrl,
  qrisImageUrl,
  qrisPayload,
  merchantName = 'mathripay.grafika Studio',
  nmid,
  amountIdr,
  itemLabel,
  size = 204,
  allowCustomUrlInput = true,
}: DynamicPaymentQrProps) {
  const safeExternalImage = useMemo(() => {
    const raw = (qrisImageUrl || '').trim();
    if (
      raw &&
      (/^https?:\/\//i.test(raw) || /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(raw))
    ) {
      return raw;
    }
    return '';
  }, [qrisImageUrl]);

  const cleanQrisPayload = (qrisPayload || '').trim();
  const hasStaticQris = Boolean(safeExternalImage || cleanQrisPayload);

  // When owner explicitly uploaded a static QRIS, let user toggle between Dynamic Payment Link QR & QRIS
  const [mode, setMode] = useState<'link' | 'qris'>('link');
  const [customUrlEnabled, setCustomUrlEnabled] = useState(false);
  const [customUrlDraft, setCustomUrlDraft] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [safeExternalImage]);

  // Determine the effective active payment link from provided props or optional custom link override
  const defaultSafeUrl = useMemo(() => sanitizeHttpUrl(paymentUrl) || '', [paymentUrl]);
  const customSafeUrl = useMemo(
    () => (customUrlEnabled ? sanitizeHttpUrl(customUrlDraft) : null),
    [customUrlEnabled, customUrlDraft]
  );

  const customUrlInvalid =
    customUrlEnabled && customUrlDraft.trim().length > 0 && !customSafeUrl;

  const activePaymentLink = customSafeUrl || defaultSafeUrl;

  const activeQrTarget =
    mode === 'qris' && hasStaticQris
      ? safeExternalImage && !imgError
        ? ''
        : cleanQrisPayload || activePaymentLink
      : activePaymentLink;

  useEffect(() => {
    let mounted = true;

    if (mode === 'qris' && safeExternalImage && !imgError) {
      setQrDataUrl('');
      return () => {
        mounted = false;
      };
    }

    if (!activeQrTarget) {
      setQrDataUrl('');
      return () => {
        mounted = false;
      };
    }

    QRCode.toDataURL(activeQrTarget, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((dataUrl) => {
        if (mounted) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (mounted) setQrDataUrl('');
      });

    return () => {
      mounted = false;
    };
  }, [activeQrTarget, mode, safeExternalImage, imgError, size]);

  const activeSrc =
    mode === 'qris' && safeExternalImage && !imgError ? safeExternalImage : qrDataUrl;

  const handleCopyLink = () => {
    if (!activePaymentLink) return;
    void copyTextSafe(activePaymentLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadQr = () => {
    if (!activeSrc) return;
    void shareOrDownloadImage(
      activeSrc,
      mode === 'qris' ? 'qris-donasi-mathripay.png' : 'qr-pembayaran-mathripay.png',
      merchantName || 'QR Pembayaran mathripay.grafika'
    );
  };

  return (
    <div
      data-testid="dynamic-payment-qr"
      className="w-full min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-4"
    >
      {/* Top Recipient Header & Optional Mode Switch */}
      <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <div className="text-xs font-bold text-[var(--ink)] truncate">{merchantName}</div>
          {itemLabel && (
            <div className="mt-0.5 text-[11px] text-[var(--muted)] truncate">{itemLabel}</div>
          )}
          {mode === 'qris' && nmid && (
            <div className="mt-0.5 font-mono text-[11px] text-[var(--muted)] tabular-nums">
              NMID: {nmid}
            </div>
          )}
        </div>

        {typeof amountIdr === 'number' && amountIdr > 0 && (
          <div
            data-testid="qr-active-amount"
            className="font-mono text-sm font-extrabold text-[var(--accent)] tabular-nums"
          >
            {formatIdr(amountIdr)}
          </div>
        )}
      </div>

      {hasStaticQris && (
        <div
          role="tablist"
          aria-label="Sumber kode QR pembayaran"
          className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'link'}
            onClick={() => setMode('link')}
            className={`min-h-[34px] rounded-md px-2.5 text-[11.5px] font-semibold transition-colors ${
              mode === 'link'
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            QR Link Pembayaran
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'qris'}
            onClick={() => setMode('qris')}
            className={`min-h-[34px] rounded-md px-2.5 text-[11.5px] font-semibold transition-colors ${
              mode === 'qris'
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            QRIS Langsung
          </button>
        </div>
      )}

      {/* High-contrast white quiet-zone QR Code frame */}
      <div className="flex w-full min-w-0 flex-col items-center justify-center">
        {activeSrc ? (
          <div className="max-w-full rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
            <img
              data-testid="dynamic-qr-image"
              src={activeSrc}
              alt={`Kode QR Pembayaran ${merchantName}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{ width: size, height: size, maxWidth: '100%' }}
              className="block aspect-square rounded-md object-contain"
            />
          </div>
        ) : (
          <div
            style={{ width: size, height: size, maxWidth: '100%' }}
            className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg)] p-4 text-center text-xs text-[var(--muted)]"
          >
            <QrCode size={28} className="mb-2 text-[var(--accent)]" />
            <span>Masukkan URL pembayaran valid untuk membuat QR instan</span>
          </div>
        )}

        <p className="mt-2.5 max-w-xs text-center text-[11px] leading-relaxed text-[var(--muted)]">
          {mode === 'qris' && hasStaticQris
            ? 'Scan QRIS via GoPay, OVO, DANA, ShopeePay, atau aplikasi m-Banking Anda.'
            : 'Scan dengan kamera HP untuk membuka tautan halaman pembayaran/donasi ini di perangkat lain (transfer dilakukan lewat rekening tertera).'}
        </p>
      </div>

      {/* Active Encoded URL Display & Quick Instant-Pay Actions */}
      {activePaymentLink && (mode === 'link' || !hasStaticQris) && (
        <div className="w-full min-w-0 space-y-2.5 border-t border-[var(--border)] pt-3.5">
          <div className="flex w-full min-w-0 items-center justify-between gap-2 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs">
            <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
              <Link2 size={13} className="shrink-0 text-[var(--accent)]" />
              <span
                data-testid="dynamic-qr-url-preview"
                title={activePaymentLink}
                className="min-w-0 flex-1 truncate font-mono text-[11px] text-[var(--ink)]"
              >
                {activePaymentLink}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              {copied ? (
                <>
                  <Check size={12} />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy size={12} />
                  Salin
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={activePaymentLink}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="instant-pay-link-btn"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              <span>Bayar Instan via Link</span>
              <ExternalLink size={13} />
            </a>
            {activeSrc && (
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] whitespace-nowrap"
              >
                <Download size={13} />
                <span>Simpan QR</span>
              </button>
            )}
          </div>
        </div>
      )}

      {mode === 'qris' && hasStaticQris && activeSrc && (
        <div className="flex justify-center border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={handleDownloadQr}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
          >
            <Download size={13} />
            Simpan Gambar QRIS
          </button>
        </div>
      )}

      {/* Optional live payment link input so user/owner can generate QR from any URL instantly */}
      {allowCustomUrlInput && mode === 'link' && (
        <div className="border-t border-[var(--border)] pt-3">
          {!customUrlEnabled ? (
            <button
              type="button"
              data-testid="toggle-custom-qr-url"
              onClick={() => {
                setCustomUrlEnabled(true);
                setCustomUrlDraft(activePaymentLink || '');
              }}
              className="text-[11.5px] font-medium text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Punya URL / payment link khusus? Buat QR dinamis dari tautan lain →
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="dynamic-qr-custom-url"
                  className="text-[11px] font-semibold text-[var(--ink)]"
                >
                  URL / Payment Link Donasi
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCustomUrlEnabled(false);
                    setCustomUrlDraft('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <RotateCcw size={11} />
                  Gunakan Link Default
                </button>
              </div>
              <input
                id="dynamic-qr-custom-url"
                data-testid="custom-qr-url-input"
                type="url"
                value={customUrlDraft}
                onChange={(e) => setCustomUrlDraft(e.target.value)}
                placeholder="https://saweria.co/... atau link Midtrans / Xendit"
                className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
              {customUrlInvalid && (
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--danger)]">
                  <AlertCircle size={12} className="shrink-0" />
                  <span>Masukkan URL lengkap yang diawali https:// atau http://</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
