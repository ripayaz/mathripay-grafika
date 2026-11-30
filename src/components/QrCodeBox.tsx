import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';
import { shareOrDownloadImage } from '../lib/reportExport';

interface QrCodeBoxProps {
  qrisImageUrl?: string;
  qrisPayload?: string;
  fallbackValue?: string;
  merchantName?: string;
  nmid?: string;
  size?: number;
}

export default function QrCodeBox({
  qrisImageUrl,
  qrisPayload,
  fallbackValue,
  merchantName,
  nmid,
  size = 196,
}: QrCodeBoxProps) {
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  const safeExternalImage =
    qrisImageUrl && (/^https?:\/\//i.test(qrisImageUrl) || /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(qrisImageUrl))
      ? qrisImageUrl
      : '';

  const qrSourceText = (qrisPayload || '').trim() || (fallbackValue || '').trim();

  useEffect(() => {
    setImgError(false);
  }, [safeExternalImage]);

  useEffect(() => {
    let active = true;
    if ((safeExternalImage && !imgError) || !qrSourceText) {
      setGeneratedDataUrl('');
      return;
    }
    QRCode.toDataURL(qrSourceText, {
      width: size * 2,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setGeneratedDataUrl(url);
      })
      .catch(() => {
        if (active) setGeneratedDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [safeExternalImage, imgError, qrSourceText, size]);

  const activeSrc = safeExternalImage && !imgError ? safeExternalImage : generatedDataUrl;
  const isCustomQris = Boolean((safeExternalImage && !imgError) || (qrisPayload || '').trim());

  const handleDownloadQr = () => {
    if (!activeSrc) return;
    void shareOrDownloadImage(
      activeSrc,
      'qris-mathripay-grafika.png',
      merchantName || 'QRIS mathripay.grafika'
    );
  };

  return (
    <div className="flex flex-col items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center space-y-3">
      <div className="text-xs font-bold text-[var(--ink)]">
        {merchantName || 'mathripay.grafika Studio'}
      </div>
      {nmid && (
        <div className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
          NMID: {nmid}
        </div>
      )}

      {activeSrc ? (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
          <img
            src={activeSrc}
            alt={`Kode QR ${merchantName || 'mathripay.grafika'}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={{ width: size, height: size }}
            className="block rounded-md object-contain"
          />
        </div>
      ) : (
        <div
          style={{ width: size, height: size }}
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg)] p-4 text-xs text-[var(--muted)]"
        >
          <QrCode size={28} className="mb-2 text-[var(--accent)]" />
          <span>QR Pembayaran siap ditampilkan</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[var(--muted)]">
        <span>
          {isCustomQris
            ? 'Scan QRIS via GoPay, OVO, DANA, ShopeePay, atau m-Banking'
            : 'Scan QR untuk membuka halaman pembayaran / dukungan'}
        </span>
      </div>

      {activeSrc && (
        <button
          type="button"
          onClick={handleDownloadQr}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
        >
          <Download size={13} />
          Simpan Gambar QR
        </button>
      )}
    </div>
  );
}
