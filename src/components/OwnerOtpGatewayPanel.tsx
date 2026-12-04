import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  MessageSquare,
  Save,
  Send,
  Trash2,
} from 'lucide-react';

interface GatewayStatusPayload {
  email: {
    configured: boolean;
    provider: 'resend' | 'smtp' | 'none';
    source: 'env' | 'console' | 'none';
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpFrom: string;
    hasSmtpPass: boolean;
    smtpPassMasked: string;
    hasResendKey: boolean;
    resendKeyMasked: string;
  };
  phone: {
    configured: boolean;
    provider: 'fonnte' | 'twilio' | 'none';
    source: 'env' | 'console' | 'none';
    hasFonnteToken: boolean;
    fonnteTokenMasked: string;
    hasTwilio: boolean;
  };
  isServerlessTmp: boolean;
}

export default function OwnerOtpGatewayPanel({
  getOwnerHeaders,
}: {
  getOwnerHeaders: () => Promise<Record<string, string>>;
}) {
  const [status, setStatus] = useState<GatewayStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Editable Email SMTP / Resend fields (secrets always start blank)
  const [smtpHost, setSmtpHost] = useState('smtp.gmail.com');
  const [smtpPort, setSmtpPort] = useState('465');
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpFrom, setSmtpFrom] = useState('');
  const [resendApiKey, setResendApiKey] = useState('');
  const [showSmtpPass, setShowSmtpPass] = useState(false);

  // Editable WhatsApp Fonnte Token field (always starts blank)
  const [fonnteToken, setFonnteToken] = useState('');
  const [showFonnteToken, setShowFonnteToken] = useState(false);

  // Test Send state
  const [testEmailTarget, setTestEmailTarget] = useState('');
  const [testPhoneTarget, setTestPhoneTarget] = useState('');
  const [testingChannel, setTestingChannel] = useState<'email' | 'phone' | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  const loadGateway = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/otp-gateway', { headers });
      if (!resp.ok) return;
      const data = (await resp.json()) as { ok: boolean; gateway: GatewayStatusPayload };
      if (data.gateway) {
        setStatus(data.gateway);
        setSmtpHost(data.gateway.email.smtpHost || 'smtp.gmail.com');
        setSmtpPort(String(data.gateway.email.smtpPort || 465));
        setSmtpUser(data.gateway.email.smtpUser || '');
        setSmtpFrom(data.gateway.email.smtpFrom || '');
      }
    } finally {
      setLoading(false);
    }
  }, [getOwnerHeaders]);

  useEffect(() => {
    void loadGateway();
  }, [loadGateway]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const headers = await getOwnerHeaders();
      const payload: Record<string, unknown> = {
        smtpHost: smtpHost.trim() || 'smtp.gmail.com',
        smtpPort: Number(smtpPort) || 465,
        smtpUser: smtpUser.trim(),
        smtpFrom: smtpFrom.trim(),
      };
      if (smtpPass.trim()) payload.smtpPass = smtpPass.trim();
      if (resendApiKey.trim()) payload.resendApiKey = resendApiKey.trim();
      if (fonnteToken.trim()) payload.fonnteToken = fonnteToken.trim();

      const resp = await fetch('/api/admin/otp-gateway', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setMessage({ ok: false, text: data.error || 'Gagal menyimpan pengaturan gateway OTP.' });
        return;
      }
      setStatus(data.gateway);
      setSmtpPass('');
      setResendApiKey('');
      setFonnteToken('');
      setMessage({
        ok: true,
        text: 'Konfigurasi OTP Email & WhatsApp berhasil disimpan di server dan langsung aktif.',
      });
    } catch {
      setMessage({ ok: false, text: 'Gagal terhubung ke server.' });
    } finally {
      setSaving(false);
    }
  };

  const handleClearSecret = async (field: 'clearSmtpPass' | 'clearResendApiKey' | 'clearFonnteToken') => {
    setSaving(true);
    setMessage(null);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/otp-gateway', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: true }),
      });
      const data = await resp.json();
      if (resp.ok && data.gateway) {
        setStatus(data.gateway);
        setMessage({ ok: true, text: 'Kredensial tersimpan berhasil dihapus dari konsol server.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTestSend = async (channel: 'email' | 'phone') => {
    const target = channel === 'email' ? testEmailTarget.trim() : testPhoneTarget.trim();
    if (!target) {
      setTestResult({
        ok: false,
        text:
          channel === 'email'
            ? 'Masukkan email tujuan uji coba terlebih dahulu.'
            : 'Masukkan nomor WhatsApp tujuan uji coba terlebih dahulu (contoh: 081234567890).',
      });
      return;
    }
    setTestingChannel(channel);
    setTestResult(null);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/otp-gateway/test', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, target }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setTestResult({ ok: false, text: data.error || 'Pengujian pengiriman OTP gagal.' });
        return;
      }
      setTestResult({ ok: true, text: data.message || 'Kode OTP uji coba berhasil dikirim.' });
    } catch {
      setTestResult({ ok: false, text: 'Terjadi kesalahan jaringan saat menguji gateway.' });
    } finally {
      setTestingChannel(null);
    }
  };

  return (
    <section
      data-testid="owner-otp-gateway-panel"
      className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <KeyRound size={15} className="shrink-0" />
            <span>Pengaturan Pengiriman OTP (Email SMTP &amp; WhatsApp Fonnte)</span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
            Atur akun pengirim Email (Gmail SMTP) dan token WhatsApp (Fonnte) agar setiap pendaftar menerima kode OTP 6 digit nyata tanpa terisi otomatis di layar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
              status?.email.configured
                ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                : 'border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--warning)]'
            }`}
          >
            <Mail size={12} />
            Email OTP:{' '}
            {loading
              ? '...'
              : status?.email.configured
                ? `Aktif (${status.email.provider.toUpperCase()})`
                : 'Pakai Link Verifikasi'}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${
              status?.phone.configured
                ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                : 'border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--warning)]'
            }`}
          >
            <MessageSquare size={12} />
            WhatsApp:{' '}
            {loading
              ? '...'
              : status?.phone.configured
                ? `Aktif (${status.phone.provider.toUpperCase()})`
                : 'Belum Diatur'}
          </span>
        </div>
      </div>

      {status?.isServerlessTmp && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
          <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[var(--warning)]" />
          <div>
            <strong>Catatan Vercel Serverless:</strong> Simpanan di sini langsung aktif selama instance hangat, namun agar permanen setelah server tidur/restart di Vercel, masukkan juga variabel{' '}
            <code>SMTP_USER</code>, <code>SMTP_PASS</code>, dan <code>FONNTE_TOKEN</code> ke{' '}
            <strong>Vercel → Settings → Environment Variables</strong> lalu Redeploy.
          </div>
        </div>
      )}

      {/* Panduan Singkat Cara Mendapatkan Kredensial */}
      <div className="grid gap-4 lg:grid-cols-2 text-xs leading-relaxed">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-1.5">
          <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
            <Mail size={14} className="text-[var(--accent)]" />
            1. Cara Isi Gmail SMTP (Gratis — Kode OTP Email)
          </div>
          <ol className="list-decimal pl-4 space-y-1 text-[var(--muted)]">
            <li>
              <strong>SMTP_USER</strong>: isi alamat Gmail pengirim milik Anda (misal: <code>ahmadrifai7508@gmail.com</code>).
            </li>
            <li>
              Buka{' '}
              <a
                href="https://myaccount.google.com/apppasswords"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                App Passwords Google
              </a>{' '}
              (pastikan Verifikasi 2 Langkah aktif), buat sandi aplikasi baru, lalu tempel 16 hurufnya ke <strong>SMTP_PASS</strong>.
            </li>
            <li>
              Jika <code>SMTP_USER</code> belum diisi, pendaftaran email tetap mengirim <strong>tautan verifikasi email resmi</strong> ke inbox pendaftar.
            </li>
          </ol>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-1.5">
          <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
            <MessageSquare size={14} className="text-[var(--accent)]" />
            2. Cara Isi Fonnte (OTP ke WhatsApp Pendaftar)
          </div>
          <ol className="list-decimal pl-4 space-y-1 text-[var(--muted)]">
            <li>
              Daftar / masuk ke{' '}
              <a
                href="https://fonnte.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                fonnte.com
              </a>
              , buka menu <strong>Device</strong>, lalu hubungkan nomor WhatsApp pengirim Anda dengan scan QR.
            </li>
            <li>
              Salin <strong>Token</strong> perangkat Fonnte tersebut, lalu tempel di kolom <strong>FONNTE_TOKEN</strong> di bawah dan klik Simpan.
            </li>
          </ol>
        </div>
      </div>

      {/* Form Pengaturan Kredensial Gateway */}
      <form onSubmit={handleSave} autoComplete="off" className="grid gap-5 lg:grid-cols-2">
        {/* Email SMTP Box */}
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/50 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--ink)]">Konfigurasi Email OTP (SMTP / Resend)</span>
            {status?.email.source === 'env' && (
              <span className="font-mono text-[10px] font-semibold text-[var(--success)]">
                Aktif dari ENV/Secrets
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2 space-y-1">
              <label htmlFor="gw-smtp-host" className="block text-[11px] font-semibold text-[var(--ink)]">
                SMTP_HOST
              </label>
              <input
                id="gw-smtp-host"
                type="text"
                autoComplete="off"
                value={smtpHost}
                onChange={(e) => setSmtpHost(e.target.value)}
                placeholder="smtp.gmail.com"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="gw-smtp-port" className="block text-[11px] font-semibold text-[var(--ink)]">
                SMTP_PORT
              </label>
              <input
                id="gw-smtp-port"
                type="number"
                autoComplete="off"
                value={smtpPort}
                onChange={(e) => setSmtpPort(e.target.value)}
                placeholder="465"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="gw-smtp-user" className="block text-[11px] font-semibold text-[var(--ink)]">
              SMTP_USER (Alamat Gmail / Email Pengirim)
            </label>
            <input
              id="gw-smtp-user"
              type="email"
              autoComplete="off"
              value={smtpUser}
              onChange={(e) => setSmtpUser(e.target.value)}
              placeholder="contoh: ahmadrifai7508@gmail.com"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gw-smtp-pass" className="block text-[11px] font-semibold text-[var(--ink)]">
                SMTP_PASS (App Password 16 Digit)
              </label>
              {status?.email.hasSmtpPass && (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[var(--success)]">
                    Tersimpan: {status.email.smtpPassMasked}
                  </span>
                  {status.email.source === 'console' && (
                    <button
                      type="button"
                      onClick={() => void handleClearSecret('clearSmtpPass')}
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--danger)] hover:underline"
                    >
                      <Trash2 size={10} /> Hapus
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="relative">
              <input
                id="gw-smtp-pass"
                type={showSmtpPass ? 'text' : 'password'}
                autoComplete="new-password"
                value={smtpPass}
                onChange={(e) => setSmtpPass(e.target.value)}
                placeholder={
                  status?.email.hasSmtpPass
                    ? 'Kosongkan jika tidak ingin mengganti App Password'
                    : 'Tempel 16-digit App Password Gmail di sini'
                }
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-3 pr-9 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showSmtpPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                onClick={() => setShowSmtpPass((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
              >
                {showSmtpPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="gw-resend-key" className="block text-[11px] font-semibold text-[var(--ink)]">
                RESEND_API_KEY (Opsional — Alternatif SMTP)
              </label>
              {status?.email.hasResendKey && (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[var(--success)]">
                    Tersimpan: {status.email.resendKeyMasked}
                  </span>
                  {status.email.source === 'console' && (
                    <button
                      type="button"
                      onClick={() => void handleClearSecret('clearResendApiKey')}
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--danger)] hover:underline"
                    >
                      <Trash2 size={10} /> Hapus
                    </button>
                  )}
                </div>
              )}
            </div>
            <input
              id="gw-resend-key"
              type="password"
              autoComplete="new-password"
              value={resendApiKey}
              onChange={(e) => setResendApiKey(e.target.value)}
              placeholder={status?.email.hasResendKey ? 'Kosongkan jika tetap' : 're_xxxxxxxx (opsional)'}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        {/* WhatsApp Fonnte Box */}
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/50 p-4 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--ink)]">Konfigurasi WhatsApp OTP (Fonnte)</span>
              {status?.phone.source === 'env' && (
                <span className="font-mono text-[10px] font-semibold text-[var(--success)]">
                  Aktif dari ENV/Secrets
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="gw-fonnte-token" className="block text-[11px] font-semibold text-[var(--ink)]">
                  FONNTE_TOKEN (Token Device dari fonnte.com)
                </label>
                {status?.phone.hasFonnteToken && (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[var(--success)]">
                      Tersimpan: {status.phone.fonnteTokenMasked}
                    </span>
                    {status.phone.source === 'console' && (
                      <button
                        type="button"
                        onClick={() => void handleClearSecret('clearFonnteToken')}
                        className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[var(--danger)] hover:underline"
                      >
                        <Trash2 size={10} /> Hapus
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="relative">
                <input
                  id="gw-fonnte-token"
                  type={showFonnteToken ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={fonnteToken}
                  onChange={(e) => setFonnteToken(e.target.value)}
                  placeholder={
                    status?.phone.hasFonnteToken
                      ? 'Kosongkan jika tidak ingin mengganti token'
                      : 'Tempel Token API perangkat Fonnte di sini'
                  }
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pl-3 pr-9 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showFonnteToken ? 'Sembunyikan token' : 'Lihat token'}
                  onClick={() => setShowFonnteToken((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  {showFonnteToken ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="gw-smtp-from" className="block text-[11px] font-semibold text-[var(--ink)]">
                SMTP_FROM (Nama &amp; Email Pengirim — Opsional)
              </label>
              <input
                id="gw-smtp-from"
                type="text"
                autoComplete="off"
                value={smtpFrom}
                onChange={(e) => setSmtpFrom(e.target.value)}
                placeholder="mathripay.grafika <emailanda@gmail.com>"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            {message && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs ${
                  message.ok
                    ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                    : 'border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]'
                }`}
              >
                {message.text}
              </div>
            )}

            <button
              type="submit"
              data-testid="save-otp-gateway-btn"
              disabled={saving}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-50"
            >
              <Save size={14} />
              {saving ? 'Menyimpan Kredensial...' : 'Simpan Pengaturan SMTP & Fonnte'}
            </button>
          </div>
        </div>
      </form>

      {/* Uji Coba Kirim OTP Nyata */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-3">
        <div className="text-xs font-semibold text-[var(--ink)]">
          Uji Coba Pengiriman OTP Nyata (Verifikasi Pengirim Aktif)
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              autoComplete="off"
              value={testEmailTarget}
              onChange={(e) => setTestEmailTarget(e.target.value)}
              placeholder="Email tujuan tes (misal: nama@gmail.com)"
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="button"
              disabled={testingChannel !== null}
              onClick={() => void handleTestSend('email')}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-50 whitespace-nowrap"
            >
              <Send size={13} />
              {testingChannel === 'email' ? 'Mengirim...' : 'Tes Email OTP'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="tel"
              autoComplete="off"
              value={testPhoneTarget}
              onChange={(e) => setTestPhoneTarget(e.target.value)}
              placeholder="Nomor WA tujuan tes (misal: 081234567890)"
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="button"
              disabled={testingChannel !== null}
              onClick={() => void handleTestSend('phone')}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-50 whitespace-nowrap"
            >
              <Send size={13} />
              {testingChannel === 'phone' ? 'Mengirim...' : 'Tes WhatsApp OTP'}
            </button>
          </div>
        </div>

        {testResult && (
          <div
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
              testResult.ok
                ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                : 'border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]'
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
            ) : (
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            )}
            <span>{testResult.text}</span>
          </div>
        )}
      </div>
    </section>
  );
}
