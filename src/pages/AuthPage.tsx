import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useProgress } from '../lib/progress';

type SignupChannel = 'email' | 'phone';
type VerifyStep = 'form' | 'verify_email' | 'verify_phone';

const ROLE_OPTIONS = [
  'Pelajar SMA',
  'Mahasiswa Teknik',
  'Insinyur / Praktisi',
  'Pengajar / Dosen',
  'Umum',
] as const;

export default function AuthPage({ defaultMode }: { defaultMode: 'login' | 'signup' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    login,
    loginWithGoogle,
    requestSignupOtp,
    verifySignupOtp,
    requestPhoneOtp,
    verifyPhoneOtp,
  } = useAuth();
  const progress = useProgress();

  const [mode, setMode] = useState<'login' | 'signup'>(defaultMode);
  const [signupChannel, setSignupChannel] = useState<SignupChannel>('email');
  const [step, setStep] = useState<VerifyStep>('form');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [role, setRole] = useState<string>('Pelajar SMA');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // OTP state
  const [otpCode, setOtpCode] = useState('');
  const [otpToken, setOtpToken] = useState<string | undefined>(undefined);
  const [sandboxOtp, setSandboxOtp] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setMode(defaultMode);
    setStep('form');
    setOtpCode('');
    setOtpToken(undefined);
    setSandboxOtp(null);
    setError(null);
    setErrorCode(null);
    setNotice(null);
  }, [defaultMode]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (user) {
      const target = (location.state as { from?: string } | null)?.from || '/progres';
      navigate(target, { replace: true });
    }
  }, [user, navigate, location.state]);

  const clearFeedback = () => {
    setError(null);
    setErrorCode(null);
    setNotice(null);
  };

  const switchMode = (nextMode: 'login' | 'signup', prefillFromIdentifier = false) => {
    if (prefillFromIdentifier && nextMode === 'signup' && identifier.trim()) {
      const raw = identifier.trim();
      if (raw.includes('@')) {
        setSignupChannel('email');
        setEmail(raw);
      } else {
        setSignupChannel('phone');
        setPhone(raw);
      }
    }
    setMode(nextMode);
    setStep('form');
    setOtpCode('');
    setSandboxOtp(null);
    clearFeedback();
  };

  const switchSignupChannel = (next: SignupChannel) => {
    setSignupChannel(next);
    setStep('form');
    setOtpCode('');
    setSandboxOtp(null);
    clearFeedback();
  };

  const currentProgressSnapshot = () => ({
    xp: progress.xp,
    streak: progress.streak,
    visited: progress.visited,
    topics: progress.topics,
    sessionsCompleted: progress.sessionsCompleted,
  });

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setGoogleLoading(true);
    try {
      const res = await loginWithGoogle(role, currentProgressSnapshot());
      if (!res.ok) setError(res.error || 'Gagal masuk dengan Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setSubmitting(true);
    try {
      const res = await login(identifier, loginPassword);
      if (!res.ok) {
        setErrorCode(res.code || null);
        setError(res.error || 'Gagal masuk ke akun.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendSignupVerification = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    clearFeedback();

    if (signupPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      if (signupChannel === 'email') {
        const res = await requestSignupOtp({
          name,
          email,
          password: signupPassword,
          role,
        });
        if (!res.ok) {
          setErrorCode(res.code || null);
          setError(res.error || 'Gagal mengirim kode verifikasi email.');
          return;
        }
        setStep('verify_email');
        setResendCooldown(45);
        setOtpToken(res.otpToken);
        setSandboxOtp(res.sandboxOtp || null);
        setNotice(
          res.deliveryMode === 'email'
            ? `Kode OTP 6 digit telah dikirim ke kotak masuk ${email.trim().toLowerCase()}.`
            : `Kode OTP 6 digit dibuat untuk ${email.trim().toLowerCase()} (mode uji — isi SMTP/Resend di server untuk kirim ke Gmail).`
        );
      } else {
        const res = await requestPhoneOtp({
          mode: 'signup',
          phone,
          name,
          password: signupPassword,
          role,
        });
        if (!res.ok) {
          setErrorCode(res.code || null);
          setError(res.error || 'Gagal mengirim kode verifikasi WhatsApp.');
          return;
        }
        setVerifiedPhone(res.phone || phone);
        setStep('verify_phone');
        setResendCooldown(45);
        setOtpToken(res.otpToken);
        setSandboxOtp(res.sandboxOtp || null);
        setNotice(
          res.deliveryMode === 'whatsapp'
            ? `Kode OTP 6 digit telah dikirim ke WhatsApp ${res.phone || phone}.`
            : res.deliveryMode === 'sms'
              ? `Kode OTP 6 digit telah dikirim via SMS ke ${res.phone || phone}.`
              : `Kode OTP 6 digit dibuat untuk WhatsApp ${res.phone || phone} (mode uji — isi FONNTE_TOKEN di server untuk kirim WA otomatis).`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySignupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrorCode(null);
    setSubmitting(true);
    try {
      if (step === 'verify_email') {
        const res = await verifySignupOtp({
          email,
          code: otpCode,
          otpToken,
          initialProgress: currentProgressSnapshot(),
        });
        if (!res.ok) {
          setError(res.error || 'Kode verifikasi email tidak valid.');
        }
      } else if (step === 'verify_phone') {
        const res = await verifyPhoneOtp({
          mode: 'signup',
          phone: verifiedPhone || phone,
          code: otpCode,
          otpToken,
          initialProgress: currentProgressSnapshot(),
        });
        if (!res.ok) {
          setError(res.error || 'Kode verifikasi WhatsApp tidak valid.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isNotRegistered =
    errorCode === 'EMAIL_NOT_REGISTERED' || errorCode === 'PHONE_NOT_REGISTERED';
  const isAlreadyRegistered =
    errorCode === 'EMAIL_EXISTS' || errorCode === 'PHONE_EXISTS';

  const pageTitle =
    step === 'verify_email'
      ? 'Verifikasi Email'
      : step === 'verify_phone'
        ? 'Verifikasi No. Telepon'
        : mode === 'login'
          ? 'Masuk ke Akun'
          : 'Daftar Akun Baru';

  const pageSubtitle =
    step === 'verify_email'
      ? `Masukkan kode 6 digit yang dikirim ke ${email.trim().toLowerCase()}`
      : step === 'verify_phone'
        ? `Masukkan kode 6 digit yang dikirim ke ${verifiedPhone || phone}`
        : mode === 'login'
          ? 'Masuk menggunakan Email atau No. Telepon terdaftar beserta kata sandi Anda.'
          : 'Isi data akun lalu verifikasi dengan kode 6 digit via Email atau No. Telepon.';

  return (
    <div className="min-w-0 py-8 sm:py-12 lg:py-14">
      <section className="mx-auto w-full max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-5">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] mb-1">
            {step === 'form' ? <ShieldCheck size={20} /> : <KeyRound size={20} />}
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--ink)]">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
            {pageSubtitle}
          </p>
        </div>

        {/* Real-web Masuk / Daftar segmented switch */}
        {step === 'form' && (
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
            <Link
              to="/masuk"
              data-testid="auth-tab-login"
              onClick={() => switchMode('login')}
              className={`min-h-[40px] flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Masuk
            </Link>
            <Link
              to="/daftar"
              data-testid="auth-tab-signup"
              onClick={() => switchMode('signup')}
              className={`min-h-[40px] flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                mode === 'signup'
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Daftar
            </Link>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            data-testid="auth-error"
            className={`rounded-xl border px-3.5 py-3 text-xs sm:text-sm space-y-2.5 ${
              isNotRegistered
                ? 'border-[var(--warning)]/50 bg-[var(--warning)]/10 text-[var(--ink)]'
                : 'border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                size={16}
                className={`mt-0.5 shrink-0 ${
                  isNotRegistered ? 'text-[var(--warning)]' : 'text-[var(--danger)]'
                }`}
              />
              <div className="min-w-0 space-y-0.5">
                {isNotRegistered && (
                  <div className="font-semibold text-[var(--warning)]">Akun belum terdaftar</div>
                )}
                <p className="leading-relaxed break-words">{error}</p>
              </div>
            </div>

            {isNotRegistered && (
              <button
                type="button"
                data-testid="auth-go-signup"
                onClick={() => switchMode('signup', true)}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
              >
                Daftar Akun Sekarang
                <ArrowRight size={14} />
              </button>
            )}

            {isAlreadyRegistered && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
              >
                Masuk ke Akun Ini
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        )}

        {/* Delivery Notice */}
        {notice && !error && (
          <div
            data-testid="auth-notice"
            className="flex items-start gap-2.5 rounded-xl border border-[var(--success)]/35 bg-[var(--success)]/10 px-3.5 py-3 text-xs text-[var(--ink)]"
          >
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[var(--success)]" />
            <span className="leading-relaxed break-words">{notice}</span>
          </div>
        )}

        {/* Sandbox delivery box when external SMTP/Resend or Fonnte WhatsApp keys are not yet configured */}
        {step !== 'form' && sandboxOtp && (
          <div
            data-testid="auth-sandbox-otp"
            className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-xs space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[var(--accent)]">
                Mode Uji OTP ({step === 'verify_email' ? 'Email / Gmail' : 'WhatsApp'})
              </span>
              <button
                type="button"
                onClick={() => setOtpCode(sandboxOtp)}
                className="rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-fg)] hover:opacity-90"
              >
                Isi Otomatis
              </button>
            </div>
            <p className="text-[var(--muted)] leading-relaxed">
              {step === 'verify_email'
                ? 'Gateway email (SMTP_USER/SMTP_PASS atau RESEND_API_KEY) belum dipasang di server, sehingga kode 6 digit ditampilkan sementara di layar:'
                : 'Gateway WhatsApp (FONNTE_TOKEN) belum dipasang di server, sehingga kode 6 digit ditampilkan sementara di layar:'}
            </p>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 text-center font-mono text-xl font-extrabold tracking-[0.3em] text-[var(--ink)]">
              {sandboxOtp}
            </div>
          </div>
        )}

        {/* LOGIN FORM — Registered Email/Phone + Mandatory Password */}
        {step === 'form' && mode === 'login' && (
          <div className="space-y-4">
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <label htmlFor="auth-identifier" className="block text-xs font-semibold text-[var(--ink)]">
                  Email atau No. Telepon Terdaftar
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <input
                    id="auth-identifier"
                    data-testid="auth-input-email"
                    type="text"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="nama@email.com atau 081234567890"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-login-password" className="block text-xs font-semibold text-[var(--ink)]">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <input
                    id="auth-login-password"
                    data-testid="auth-input-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi Anda"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                data-testid="auth-submit"
                disabled={submitting || googleLoading}
                className="min-h-[44px] flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? 'Memeriksa Akun...' : 'Masuk'}
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-[var(--border)]" />
              <span className="mx-3 shrink-0 text-[11px] font-medium text-[var(--muted)]">
                atau masuk dengan
              </span>
              <div className="flex-grow border-t border-[var(--border)]" />
            </div>

            <button
              type="button"
              data-testid="auth-google-btn"
              disabled={googleLoading || submitting}
              onClick={handleGoogleSignIn}
              className="min-h-[44px] flex w-full items-center justify-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-subtle)] disabled:opacity-60 whitespace-nowrap"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {googleLoading ? 'Menghubungkan...' : 'Lanjutkan dengan Google'}
            </button>

            <p className="text-center text-xs text-[var(--muted)] pt-1">
              Belum punya akun?{' '}
              <Link
                to="/daftar"
                onClick={() => switchMode('signup')}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Daftar gratis di sini
              </Link>
            </p>
          </div>
        )}

        {/* SIGNUP FORM — Requires Email OR Phone + Password + 6-digit OTP Verification */}
        {step === 'form' && mode === 'signup' && (
          <div className="space-y-4">
            <div
              role="tablist"
              aria-label="Pilih metode verifikasi pendaftaran"
              className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={signupChannel === 'email'}
                data-testid="auth-channel-email"
                onClick={() => switchSignupChannel('email')}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  signupChannel === 'email'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Mail size={14} />
                Via Email (Gmail)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={signupChannel === 'phone'}
                data-testid="auth-channel-phone"
                onClick={() => switchSignupChannel('phone')}
                className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  signupChannel === 'phone'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Phone size={14} />
                Via WhatsApp (HP)
              </button>
            </div>

            <form onSubmit={handleSendSignupVerification} className="space-y-3.5">
              <div className="space-y-1.5">
                <label htmlFor="auth-signup-name" className="block text-xs font-semibold text-[var(--ink)]">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <input
                    id="auth-signup-name"
                    data-testid="auth-input-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              {signupChannel === 'email' ? (
                <div className="space-y-1.5">
                  <label htmlFor="auth-signup-email" className="block text-xs font-semibold text-[var(--ink)]">
                    Alamat Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    />
                    <input
                      id="auth-signup-email"
                      data-testid="auth-input-email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCapitalize="none"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@gmail.com"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label htmlFor="auth-signup-phone" className="block text-xs font-semibold text-[var(--ink)]">
                    Nomor Telepon / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    />
                    <input
                      id="auth-signup-phone"
                      data-testid="auth-input-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="081234567890 atau +62812..."
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-signup-role" className="block text-xs font-semibold text-[var(--ink)]">
                  Peran / Jenjang
                </label>
                <div className="relative">
                  <GraduationCap
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <select
                    id="auth-signup-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-signup-password" className="block text-xs font-semibold text-[var(--ink)]">
                  Kata Sandi <span className="font-normal text-[var(--muted)]">(min. 6 karakter)</span>
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <input
                    id="auth-signup-password"
                    data-testid="auth-input-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Buat kata sandi"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-signup-confirm" className="block text-xs font-semibold text-[var(--ink)]">
                  Konfirmasi Kata Sandi
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <input
                    id="auth-signup-confirm"
                    data-testid="auth-input-confirm-password"
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPass ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'}
                    onClick={() => setShowConfirmPass((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmPassword && signupPassword !== confirmPassword && (
                  <p className="text-[11px] font-medium text-[var(--danger)]">
                    Konfirmasi kata sandi belum cocok.
                  </p>
                )}
              </div>

              <button
                type="submit"
                data-testid="auth-submit"
                disabled={submitting || googleLoading}
                className="min-h-[44px] flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting
                  ? 'Mengirim Kode OTP...'
                  : signupChannel === 'email'
                    ? 'Kirim Kode OTP ke Email'
                    : 'Kirim Kode OTP ke WhatsApp'}
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="relative flex items-center">
              <div className="flex-grow border-t border-[var(--border)]" />
              <span className="mx-3 shrink-0 text-[11px] font-medium text-[var(--muted)]">
                atau daftar cepat
              </span>
              <div className="flex-grow border-t border-[var(--border)]" />
            </div>

            <button
              type="button"
              data-testid="auth-google-btn"
              disabled={googleLoading || submitting}
              onClick={handleGoogleSignIn}
              className="min-h-[44px] flex w-full items-center justify-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-subtle)] disabled:opacity-60 whitespace-nowrap"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              {googleLoading ? 'Menghubungkan...' : 'Daftar dengan Google'}
            </button>

            <p className="text-center text-xs text-[var(--muted)] pt-1">
              Sudah punya akun?{' '}
              <Link
                to="/masuk"
                onClick={() => switchMode('login')}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        )}

        {/* OTP VERIFICATION STEP (EMAIL OR PHONE SIGNUP) */}
        {step !== 'form' && (
          <form onSubmit={handleVerifySignupCode} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-otp" className="block text-xs font-semibold text-[var(--ink)]">
                Kode Verifikasi (6 digit)
              </label>
              <div className="relative">
                <KeyRound
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  id="auth-otp"
                  data-testid="auth-input-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  pattern="\d{6}"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="min-h-[48px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-10 pr-4 text-center font-mono text-lg font-bold tracking-[0.35em] text-[var(--ink)] placeholder:tracking-[0.2em] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              data-testid="auth-verify-otp-btn"
              disabled={submitting || otpCode.length !== 6}
              className="min-h-[44px] flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? 'Memverifikasi...' : 'Verifikasi & Buat Akun'}
              <ArrowRight size={15} />
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <button
                type="button"
                disabled={submitting || resendCooldown > 0}
                onClick={() => void handleSendSignupVerification()}
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline disabled:opacity-50 disabled:no-underline"
              >
                <RefreshCw size={12} />
                {resendCooldown > 0 ? `Kirim ulang (${resendCooldown}s)` : 'Kirim ulang kode'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setStep('form');
                  setOtpCode('');
                  setSandboxOtp(null);
                  clearFeedback();
                }}
                className="inline-flex items-center gap-1 font-medium text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <ArrowLeft size={12} />
                Ubah {step === 'verify_email' ? 'Email' : 'No. Telepon'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
