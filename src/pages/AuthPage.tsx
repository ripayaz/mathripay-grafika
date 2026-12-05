import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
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
import { evaluatePasswordRules, getPasswordValidationError } from '../lib/passwordPolicy';

type SignupChannel = 'email' | 'phone';
type VerifyStep = 'form' | 'verify_email' | 'verify_email_link' | 'verify_phone';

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
    confirmSignupEmailLink,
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

  // OTP & email verification state
  const [otpCode, setOtpCode] = useState('');
  const [otpToken, setOtpToken] = useState<string | undefined>(undefined);
  const [verificationToken, setVerificationToken] = useState<string | undefined>(undefined);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [gatewayStatus, setGatewayStatus] = useState<{
    configured: boolean;
    phoneConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    setMode(defaultMode);
    setStep('form');
    setOtpCode('');
    setOtpToken(undefined);
    setVerificationToken(undefined);
    setError(null);
    setErrorCode(null);
    setNotice(null);
    setFieldErrors({});
  }, [defaultMode]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/mailer-status')
      .then(async (r) => {
        if (!r.ok) return null;
        return (await r.json()) as { configured?: boolean; phoneConfigured?: boolean };
      })
      .then((d) => {
        if (active && d) {
          setGatewayStatus({
            configured: Boolean(d.configured),
            phoneConfigured: Boolean(d.phoneConfigured),
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
    setFieldErrors({});
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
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
    clearFeedback();
  };

  const switchSignupChannel = (next: SignupChannel) => {
    setSignupChannel(next);
    setStep('form');
    setOtpCode('');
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
      if (!res.ok) {
        setErrorCode(res.code || null);
        setError(res.error || 'Gagal masuk dengan Google.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const nextErrors: Record<string, string> = {};
    if (!identifier.trim()) {
      nextErrors.identifier = 'Kolom ini wajib diisi.';
    }
    const loginPwErr = getPasswordValidationError(loginPassword);
    if (!loginPassword) {
      nextErrors.loginPassword = 'Kolom ini wajib diisi.';
    } else if (loginPwErr) {
      nextErrors.loginPassword = loginPwErr;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError(
        nextErrors.loginPassword ||
          nextErrors.identifier ||
          'Mohon lengkapi semua kolom yang wajib diisi.'
      );
      return;
    }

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

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) {
      nextErrors.name = 'Kolom ini wajib diisi.';
    } else if (name.trim().length < 2) {
      nextErrors.name = 'Nama lengkap minimal 2 karakter.';
    }

    if (signupChannel === 'email') {
      if (!email.trim()) {
        nextErrors.email = 'Kolom ini wajib diisi.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        nextErrors.email = 'Format alamat email tidak valid.';
      }
    } else if (!phone.trim()) {
      nextErrors.phone = 'Kolom ini wajib diisi.';
    }

    const pwError = getPasswordValidationError(signupPassword);
    if (!signupPassword) {
      nextErrors.signupPassword = 'Kolom ini wajib diisi.';
    } else if (pwError) {
      nextErrors.signupPassword = pwError;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Kolom ini wajib diisi.';
    } else if (signupPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Konfirmasi kata sandi tidak cocok.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setError(
        nextErrors.signupPassword ||
          nextErrors.confirmPassword ||
          'Mohon lengkapi semua kolom wajib diisi dengan benar.'
      );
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
        if (res.deliveryMode === 'firebase_link') {
          setOtpCode('');
          setStep('verify_email_link');
          setResendCooldown(45);
          setVerificationToken(res.verificationToken);
          setNotice(
            `Email verifikasi resmi telah dikirim ke ${email.trim().toLowerCase()}. Buka kotak masuk atau folder Spam Anda, klik tautannya, lalu ketuk tombol konfirmasi di bawah.`
          );
        } else {
          setOtpCode('');
          setStep('verify_email');
          setResendCooldown(45);
          setOtpToken(res.otpToken);
          setNotice(
            `Kode OTP 6 digit telah dikirim ke email ${email.trim().toLowerCase()}. Periksa kotak masuk atau folder Spam Anda.`
          );
        }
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
        setOtpCode('');
        setStep('verify_phone');
        setResendCooldown(45);
        setOtpToken(res.otpToken);
        setNotice(
          res.deliveryMode === 'whatsapp'
            ? `Kode OTP 6 digit telah dikirim ke WhatsApp ${res.phone || phone}.`
            : `Kode OTP 6 digit telah dikirim via SMS ke ${res.phone || phone}.`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmEmailLink = async () => {
    setError(null);
    setErrorCode(null);
    setSubmitting(true);
    try {
      const res = await confirmSignupEmailLink({
        email,
        password: signupPassword,
        verificationToken,
        initialProgress: currentProgressSnapshot(),
      });
      if (!res.ok) {
        setErrorCode(res.code || null);
        setError(res.error || 'Email belum terverifikasi. Klik tautan verifikasi di email Anda terlebih dahulu.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySignupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrorCode(null);

    if (otpCode.trim().length !== 6) {
      const msg = !otpCode.trim()
        ? 'Kolom kode OTP wajib diisi.'
        : 'Masukkan 6 digit kode verifikasi dengan lengkap.';
      setFieldErrors({ otpCode: msg });
      setError(msg);
      return;
    }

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
  const isPhoneGatewayUnset = errorCode === 'PHONE_GATEWAY_NOT_CONFIGURED';

  const pageTitle =
    step === 'verify_email' || step === 'verify_email_link'
      ? 'Verifikasi Email'
      : step === 'verify_phone'
        ? 'Verifikasi No. Telepon'
        : mode === 'login'
          ? 'Masuk ke Akun'
          : 'Daftar Akun Baru';

  const pageSubtitle =
    step === 'verify_email_link'
      ? `Tautan verifikasi dikirim ke ${email.trim().toLowerCase()}`
      : step === 'verify_email'
        ? `Masukkan kode 6 digit yang dikirim ke ${email.trim().toLowerCase()}`
        : step === 'verify_phone'
          ? `Masukkan kode 6 digit yang dikirim ke ${verifiedPhone || phone}`
          : mode === 'login'
            ? 'Masuk menggunakan Email atau No. Telepon terdaftar beserta kata sandi Anda.'
            : 'Isi data akun lalu verifikasi lewat Email atau No. Telepon Anda.';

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

            {errorCode === 'USE_GOOGLE' && (
              <button
                type="button"
                disabled={googleLoading || submitting}
                onClick={() => void handleGoogleSignIn()}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
              >
                {googleLoading ? 'Menghubungkan...' : 'Lanjutkan dengan Google Sekarang'}
                <ArrowRight size={14} />
              </button>
            )}

            {errorCode === 'POPUP_BLOCKED' && typeof window !== 'undefined' && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
              >
                Buka di Tab Browser Penuh
                <ArrowRight size={14} />
              </a>
            )}

            {isPhoneGatewayUnset && (
              <button
                type="button"
                onClick={() => switchSignupChannel('email')}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
              >
                Gunakan Verifikasi Email Sekarang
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

        {/* LOGIN FORM — Registered Email/Phone + Mandatory Password */}
        {step === 'form' && mode === 'login' && (
          <div className="space-y-4">
            <form noValidate onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-identifier" className="block text-xs font-semibold text-[var(--ink)]">
                    Email atau No. Telepon Terdaftar
                  </label>
                  <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                </div>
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
                    aria-invalid={Boolean(fieldErrors.identifier)}
                    autoComplete="username"
                    autoCapitalize="none"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      clearFieldError('identifier');
                    }}
                    placeholder="nama@email.com atau 081234567890"
                    className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                      fieldErrors.identifier
                        ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                        : 'border-[var(--border)] focus:border-[var(--accent)]'
                    }`}
                  />
                </div>
                {fieldErrors.identifier && (
                  <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.identifier}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-login-password" className="block text-xs font-semibold text-[var(--ink)]">
                    Kata Sandi
                  </label>
                  <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                </div>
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
                    minLength={8}
                    aria-invalid={Boolean(fieldErrors.loginPassword)}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      clearFieldError('loginPassword');
                    }}
                    placeholder="Contoh: Rifai@2026"
                    className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                      fieldErrors.loginPassword
                        ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                        : 'border-[var(--border)] focus:border-[var(--accent)]'
                    }`}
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
                {fieldErrors.loginPassword && (
                  <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.loginPassword}</p>
                )}
                <PasswordRulesChecklist password={loginPassword} />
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

            {signupChannel === 'phone' && gatewayStatus && !gatewayStatus.phoneConfigured && (
              <div className="rounded-xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-3.5 py-3 text-xs leading-relaxed text-[var(--ink)] space-y-2.5">
                <p>
                  OTP WhatsApp otomatis aktif setelah token <strong>Fonnte</strong> atau <strong>Infobip WhatsApp</strong> dimasukkan di Konsol Pengelola (tidak perlu pengaturan Firebase Console). Untuk langsung daftar &amp; terverifikasi sekarang, pilih <strong>Daftar dengan Google</strong> atau <strong>Via Email (Gmail)</strong>.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={googleLoading || submitting}
                    onClick={() => void handleGoogleSignIn()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
                  >
                    {googleLoading ? 'Menghubungkan...' : 'Daftar dengan Google'}
                    <ArrowRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => switchSignupChannel('email')}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                  >
                    Pakai Via Email (Gmail)
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}

            <form noValidate onSubmit={handleSendSignupVerification} className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-signup-name" className="block text-xs font-semibold text-[var(--ink)]">
                    Nama Lengkap
                  </label>
                  <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                </div>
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
                    aria-invalid={Boolean(fieldErrors.name)}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                    placeholder="Nama lengkap Anda"
                    className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                      fieldErrors.name
                        ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                        : 'border-[var(--border)] focus:border-[var(--accent)]'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.name}</p>
                )}
              </div>

              {signupChannel === 'email' ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="auth-signup-email" className="block text-xs font-semibold text-[var(--ink)]">
                      Alamat Email
                    </label>
                    <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                  </div>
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
                      aria-invalid={Boolean(fieldErrors.email)}
                      autoComplete="email"
                      autoCapitalize="none"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="nama@gmail.com"
                      className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                        fieldErrors.email
                          ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                          : 'border-[var(--border)] focus:border-[var(--accent)]'
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.email}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="auth-signup-phone" className="block text-xs font-semibold text-[var(--ink)]">
                      Nomor Telepon / WhatsApp
                    </label>
                    <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                  </div>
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
                      aria-invalid={Boolean(fieldErrors.phone)}
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearFieldError('phone');
                      }}
                      placeholder="081234567890 atau +62812..."
                      className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                        fieldErrors.phone
                          ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                          : 'border-[var(--border)] focus:border-[var(--accent)]'
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.phone}</p>
                  )}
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
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-signup-password" className="block text-xs font-semibold text-[var(--ink)]">
                    Kata Sandi
                  </label>
                  <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                </div>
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
                    minLength={8}
                    aria-invalid={Boolean(fieldErrors.signupPassword)}
                    autoComplete="new-password"
                    value={signupPassword}
                    onChange={(e) => {
                      setSignupPassword(e.target.value);
                      clearFieldError('signupPassword');
                    }}
                    placeholder="Contoh: Rifai@2026"
                    className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                      fieldErrors.signupPassword
                        ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                        : 'border-[var(--border)] focus:border-[var(--accent)]'
                    }`}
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
                {fieldErrors.signupPassword && (
                  <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.signupPassword}</p>
                )}
                <PasswordRulesChecklist password={signupPassword} />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="auth-signup-confirm" className="block text-xs font-semibold text-[var(--ink)]">
                    Konfirmasi Kata Sandi
                  </label>
                  <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
                </div>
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
                    minLength={8}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Ulangi kata sandi yang sama"
                    className={`min-h-[44px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none ${
                      fieldErrors.confirmPassword
                        ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                        : 'border-[var(--border)] focus:border-[var(--accent)]'
                    }`}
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
                {(fieldErrors.confirmPassword || (confirmPassword && signupPassword !== confirmPassword)) && (
                  <p className="text-[11px] font-medium text-[var(--danger)]">
                    {fieldErrors.confirmPassword || 'Konfirmasi kata sandi belum cocok.'}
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
                  ? 'Mengirim Verifikasi...'
                  : signupChannel === 'email'
                    ? 'Kirim Verifikasi ke Email'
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

        {/* FIREBASE EMAIL LINK VERIFICATION STEP */}
        {step === 'verify_email_link' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-2 text-xs leading-relaxed text-[var(--ink)]">
              <div className="font-semibold text-[var(--ink)]">Langkah Verifikasi:</div>
              <ol className="list-decimal pl-4 space-y-1 text-[var(--muted)]">
                <li>
                  Buka aplikasi email Anda (<span className="font-semibold text-[var(--ink)]">{email.trim().toLowerCase()}</span>) dan periksa folder <strong>Kotak Masuk</strong> atau <strong>Spam</strong>.
                </li>
                <li>Klik tautan verifikasi yang baru saja dikirim ke email Anda.</li>
                <li>Kembali ke halaman ini lalu ketuk tombol di bawah untuk mengaktifkan akun &amp; masuk.</li>
              </ol>
            </div>

            <button
              type="button"
              data-testid="auth-confirm-email-link-btn"
              disabled={submitting}
              onClick={() => void handleConfirmEmailLink()}
              className="min-h-[44px] flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? 'Memeriksa Verifikasi...' : 'Saya Sudah Klik Tautan & Buat Akun'}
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
                {resendCooldown > 0 ? `Kirim ulang (${resendCooldown}s)` : 'Kirim ulang email'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setStep('form');
                  setVerificationToken(undefined);
                  clearFeedback();
                }}
                className="inline-flex items-center gap-1 font-medium text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <ArrowLeft size={12} />
                Ubah Email
              </button>
            </div>
          </div>
        )}

        {/* OTP VERIFICATION STEP (EMAIL OR PHONE SIGNUP) */}
        {(step === 'verify_email' || step === 'verify_phone') && (
          <form key={step} noValidate autoComplete="off" onSubmit={handleVerifySignupCode} className="space-y-4">

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="auth-otp" className="block text-xs font-semibold text-[var(--ink)]">
                  Kode Verifikasi (6 digit)
                </label>
                <span className="text-[11px] font-semibold text-[var(--danger)]">* Wajib diisi</span>
              </div>
              <div className="relative">
                <KeyRound
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  key={`${step}-input`}
                  id="auth-otp"
                  name="manual_otp_code"
                  data-testid="auth-input-otp"
                  data-lpignore="true"
                  data-form-type="other"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  aria-invalid={Boolean(fieldErrors.otpCode)}
                  maxLength={6}
                  pattern="\d{6}"
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                    clearFieldError('otpCode');
                  }}
                  placeholder="000000"
                  className={`min-h-[48px] w-full rounded-lg border bg-[var(--bg)] py-2 pl-10 pr-4 text-center font-mono text-lg font-bold tracking-[0.35em] text-[var(--ink)] placeholder:tracking-[0.2em] placeholder:text-[var(--muted)]/60 focus:outline-none ${
                    fieldErrors.otpCode
                      ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                      : 'border-[var(--border)] focus:border-[var(--accent)]'
                  }`}
                />
              </div>
              {fieldErrors.otpCode && (
                <p className="text-[11px] font-medium text-[var(--danger)]">{fieldErrors.otpCode}</p>
              )}
            </div>

            <button
              type="submit"
              data-testid="auth-verify-otp-btn"
              disabled={submitting}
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

function PasswordRulesChecklist({ password }: { password: string }) {
  const rules = evaluatePasswordRules(password);
  const items = [
    { key: 'len', label: 'Min. 8 karakter', met: rules.minLength },
    { key: 'letter', label: 'Huruf (A–Z / a–z)', met: rules.hasLetter },
    { key: 'number', label: 'Angka (0–9)', met: rules.hasNumber },
    { key: 'symbol', label: 'Kode/simbol (!@#$ dll.)', met: rules.hasSymbol },
  ];

  return (
    <div
      data-testid="password-rules-checklist"
      className="rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-2.5 space-y-1.5"
    >
      <div className="text-[11px] font-medium text-[var(--muted)]">
        Wajib kombinasi huruf, angka, dan kode/simbol <span className="text-[var(--ink)]">(contoh: Rifai@2026)</span>
      </div>
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-1">
        {items.map((item) => (
          <div
            key={item.key}
            className={`flex items-center gap-1.5 text-[11px] ${
              item.met
                ? 'font-semibold text-[var(--success)]'
                : password.length > 0
                  ? 'text-[var(--ink)]/75'
                  : 'text-[var(--muted)]'
            }`}
          >
            <Check
              size={12}
              className={`shrink-0 ${item.met ? 'opacity-100' : 'opacity-35'}`}
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
