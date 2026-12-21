import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  authenticateByIdentifier,
  authenticatePhoneUser,
  cancelPendingOtp,
  changeUserPassword,
  confirmFirebaseEmailVerification,
  deleteRegisteredUser,
  getLeaderboard,
  getRegisteredUserById,
  getSessionUser,
  listAuthEvents,
  listRegisteredUsers,
  normalizePhone,
  prepareEmailVerifyOtp,
  prepareFirebaseEmailVerification,
  preparePhoneOtp,
  prepareSignupOtp,
  recordAuthEvent,
  revokeSession,
  syncUserWorkspace,
  updateUserProfile,
  updateUserRoleByAdmin,
  verifyEmailOtpForUser,
  verifyPhoneOtp,
  verifySignupOtpAndCreateUser,
} from './server/auth.ts';
import {
  getAdminOtpGatewayStatus,
  getMailerStatus,
  getPhoneMailerStatus,
  saveOtpGatewaySettings,
  sendOtpEmail,
  sendPhoneOtp,
} from './server/mailer.ts';
import { generateRobotsTxt, generateSitemapXml, getSitemapRoutes } from './generate-sitemap.ts';
import {
  getAffiliateClickSummary,
  getPaymentOrderById,
  getSiteSetting,
  hasPaidProOrder,
  listPaymentOrders,
  recordAffiliateClick,
  setSiteSetting,
  updatePaymentOrderStatus,
} from './server/db.ts';
import {
  buildOrdersCsv,
  createCheckoutOrder,
  getPublicMonetizationConfig,
  handleMidtransWebhook,
  handleXenditWebhook,
  saveMonetizationConfig,
} from './server/monetization.ts';
import { QUESTIONS } from './server/questions.ts';
import { buildRouteSeo, injectSeoHtml } from './server/seo.ts';
import { TOPICS, byId } from './src/data/topics.ts';
import {
  clearVisits,
  extractClientIp,
  identifyVisitor,
  loadVisits,
  parseUserAgent,
  recordVisit,
} from './server/visitors.ts';

const OWNER_EMAIL = 'ahmadrifai7508@gmail.com';

function resolveDefaultPublicUrl(): string {
  const candidates = [
    process.env.PUBLIC_URL,
    process.env.SITE_URL,
    process.env.RENDER_EXTERNAL_URL,
    process.env.URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : '',
    process.env.KOYEB_PUBLIC_DOMAIN ? `https://${process.env.KOYEB_PUBLIC_DOMAIN}` : '',
    process.env.APP_URL && !/ais-dev-/i.test(process.env.APP_URL) ? process.env.APP_URL : '',
  ];
  for (const raw of candidates) {
    const val = (raw || '').trim().replace(/\/+$/, '');
    if (val && /^https?:\/\//i.test(val)) return val;
  }
  return 'https://mathripay-grafika-c138.vercel.app';
}

const DEFAULT_SHARED_URL = resolveDefaultPublicUrl();

function extractRequestHost(req: express.Request): string {
  return String(req.headers['x-forwarded-host'] || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
}

function isLegacyAiStudioHost(req: express.Request): boolean {
  const host = extractRequestHost(req);
  return /(^|\.)mathripay1grafika\.ai\.studio(:\d+)?$/i.test(host);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveProjectFile(...segments: string[]): string {
  const roots = [__dirname, path.resolve(__dirname, '..'), process.cwd()];
  for (const root of roots) {
    const candidate = path.resolve(root, ...segments);
    if (fs.existsSync(candidate)) return candidate;
  }
  return path.resolve(process.cwd(), ...segments);
}

const app = express();
const isDevMode = process.env.npm_lifecycle_event === 'dev';
const PORT = isDevMode ? 3000 : Number(process.env.PORT) || 3000;

app.set('trust proxy', true);
app.use(express.json());
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function resolveBaseUrl(req: express.Request): string {
  const customCanonical = getSiteSetting('canonical_base_url').trim();
  if (customCanonical && /^https?:\/\//i.test(customCanonical) && !/mathripay1grafika\.ai\.studio/i.test(customCanonical)) {
    return customCanonical.replace(/\/+$/, '');
  }
  if (isLegacyAiStudioHost(req)) {
    return DEFAULT_SHARED_URL;
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
  const reqHost = extractRequestHost(req);
  if (reqHost && !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(reqHost)) {
    return `${proto}://${reqHost}`.replace(/\/+$/, '');
  }
  const platformUrl = resolveDefaultPublicUrl();
  if (platformUrl && platformUrl !== 'https://mathripay-grafika-c138.vercel.app') {
    return platformUrl;
  }
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured) && !/mathripay1grafika\.ai\.studio/i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  return DEFAULT_SHARED_URL;
}

app.get('/robots.txt', (req, res) => {
  const base = resolveBaseUrl(req);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('text/plain').send(generateRobotsTxt(base));
});

app.get('/sitemap.xml', (req, res) => {
  const base = resolveBaseUrl(req);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('application/xml').send(generateSitemapXml(base));
});

const DEFAULT_GOOGLE_SITE_VERIFICATION =
  'LDDLeS50PJsgBSFC9kZpTtCKP281JEOyWx2kTkUDKSg,Uduqo9z-FuS5coXj5Xbz8DSiVQRHs44rDjstMuFxZZ8,-fsphDia20UB-YOViUqbTvdvERUNGmo4LrhOUYqqiZA';

function resolveGoogleVerificationToken(): string {
  const parts = [
    getSiteSetting('google_site_verification'),
    process.env.GOOGLE_SITE_VERIFICATION || '',
    DEFAULT_GOOGLE_SITE_VERIFICATION,
  ]
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.join(',');
}

function resolveGoogleHtmlFile(): string {
  return (getSiteSetting('google_html_file') || process.env.GOOGLE_HTML_FILE || '').trim().replace(/^\/+/, '');
}

app.get(/^\/google[a-zA-Z0-9_-]{4,64}\.html$/, (req, res, next) => {
  const reqFile = req.path.replace(/^\/+/, '');
  const staticCandidates = [
    resolveProjectFile('public', reqFile),
    resolveProjectFile('dist', reqFile),
  ];
  for (const candidate of staticCandidates) {
    if (fs.existsSync(candidate)) {
      res
        .status(200)
        .set({
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        })
        .send(fs.readFileSync(candidate, 'utf-8'));
      return;
    }
  }
  const savedFile = resolveGoogleHtmlFile();
  if (savedFile && reqFile === savedFile) {
    res
      .status(200)
      .set({
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      })
      .send(`google-site-verification: ${savedFile}`);
    return;
  }
  next();
});

const AUTH_COOKIE = 'mathripay_sid';

function extractAuthToken(req: express.Request): string {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const rawCookie = req.headers.cookie;
  if (typeof rawCookie === 'string') {
    for (const part of rawCookie.split(';')) {
      const [k, ...rest] = part.trim().split('=');
      if (k === AUTH_COOKIE) {
        return decodeURIComponent(rest.join('='));
      }
    }
  }
  return '';
}

function setAuthCookie(req: express.Request, res: express.Response, token: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
  } as express.CookieOptions);
}

function clearAuthCookie(req: express.Request, res: express.Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie(AUTH_COOKIE, {
    path: '/',
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
  } as express.CookieOptions);
}

const authRateBuckets = new Map<string, number[]>();

function isAuthRateLimited(ip: string, limit = 20, windowMs = 60_000): boolean {
  const key = ip || 'unknown';
  const now = Date.now();
  const recent = (authRateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    authRateBuckets.set(key, recent);
    return true;
  }
  recent.push(now);
  authRateBuckets.set(key, recent);
  if (authRateBuckets.size > 1000) {
    const firstKey = authRateBuckets.keys().next().value;
    if (firstKey) authRateBuckets.delete(firstKey);
  }
  return false;
}

function isSameOriginMutation(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const hostHeader = String(req.headers['x-forwarded-host'] || req.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(hostHeader && originHost === hostHeader);
  } catch {
    return false;
  }
}

const firebaseTokenCache = new Map<
  string,
  { uid: string; email: string; emailVerified: boolean; name: string; exp: number }
>();

function loadFirebaseApiKey(): string {
  try {
    const cfgPath = resolveProjectFile('firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { apiKey?: string };
      return cfg.apiKey || '';
    }
  } catch {
    // ignore
  }
  return '';
}

const FIREBASE_API_KEY = loadFirebaseApiKey();

async function verifyFirebaseToken(
  idToken: string
): Promise<{ uid: string; email: string; emailVerified: boolean; name: string } | null> {
  if (!idToken || !FIREBASE_API_KEY) return null;
  const cached = firebaseTokenCache.get(idToken);
  if (cached && cached.exp > Date.now()) {
    return cached;
  }
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: { localId?: string; email?: string; emailVerified?: boolean; displayName?: string }[];
    };
    const fbUser = data.users?.[0];
    if (!fbUser?.localId || !fbUser?.email) return null;
    const verified = {
      uid: fbUser.localId,
      email: fbUser.email.toLowerCase(),
      emailVerified: Boolean(fbUser.emailVerified),
      name: fbUser.displayName || fbUser.email.split('@')[0],
      exp: Date.now() + 5 * 60 * 1000,
    };
    firebaseTokenCache.set(idToken, verified);
    if (firebaseTokenCache.size > 200) {
      const firstKey = firebaseTokenCache.keys().next().value;
      if (firstKey) firebaseTokenCache.delete(firstKey);
    }
    return verified;
  } catch {
    return null;
  }
}

async function getOwnerAuthStatus(req: express.Request): Promise<'owner' | 'forbidden' | 'unauthenticated'> {
  const fbHeader = req.headers['x-firebase-token'];
  const fbQuery = typeof req.query.fbToken === 'string' ? req.query.fbToken : '';
  const fbToken = typeof fbHeader === 'string' && fbHeader.trim() ? fbHeader.trim() : fbQuery.trim();
  if (fbToken) {
    const verified = await verifyFirebaseToken(fbToken);
    if (verified) {
      return verified.email === OWNER_EMAIL && verified.emailVerified ? 'owner' : 'forbidden';
    }
  }
  const serverToken = extractAuthToken(req);
  if (serverToken && getSessionUser(serverToken)) {
    return 'forbidden';
  }
  return 'unauthenticated';
}

async function requireOwner(req: express.Request, res: express.Response, next: express.NextFunction) {
  const status = await getOwnerAuthStatus(req);
  if (status === 'owner') {
    next();
    return;
  }
  if (status === 'forbidden') {
    res.status(403).json({
      error: 'Akses ditolak. Fitur monitoring hanya dapat dibuka oleh pemilik situs.',
    });
    return;
  }
  res.status(401).json({
    error: 'Autentikasi pemilik diperlukan untuk mengakses monitoring.',
  });
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    questions: QUESTIONS.length,
    topics: TOPICS.length,
    storage: process.env.VERCEL ? 'ephemeral-tmp' : 'sqlite-disk',
    baseUrl: resolveBaseUrl(req),
  });
});

app.get('/api/auth/mailer-status', (_req, res) => {
  const emailStatus = getMailerStatus();
  const phoneStatus = getPhoneMailerStatus();
  res.json({
    configured: emailStatus.configured,
    phoneConfigured: phoneStatus.configured,
  });
});

app.post('/api/auth/signup/request-otp', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`otp-req:${clientIp}`, 12, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak permintaan kode verifikasi. Coba lagi sebentar.' });
    return;
  }
  const { name, email, password, role } = req.body ?? {};
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Nama, email, dan kata sandi wajib diisi.' });
    return;
  }

  if (!getMailerStatus().configured) {
    const fbPrep = await prepareFirebaseEmailVerification({
      name,
      email,
      password,
      role: typeof role === 'string' ? role : 'Pelajar SMA',
    });
    if (!fbPrep.ok) {
      const status =
        fbPrep.code === 'EMAIL_EXISTS' || fbPrep.code === 'USE_GOOGLE'
          ? 409
          : fbPrep.code === 'COOLDOWN'
            ? 429
            : fbPrep.code === 'UNAVAILABLE'
              ? 502
              : 400;
      res.status(status).json({ code: fbPrep.code, error: fbPrep.error });
      return;
    }
    res.json({
      ok: true,
      email: fbPrep.email,
      expiresInSec: fbPrep.expiresInSec,
      deliveryMode: 'firebase_link',
      verificationToken: fbPrep.verificationToken,
    });
    return;
  }

  const prep = prepareSignupOtp({
    name,
    email,
    password,
    role: typeof role === 'string' ? role : 'Pelajar SMA',
  });
  if (!prep.ok) {
    const status = prep.code === 'EMAIL_EXISTS' ? 409 : prep.code === 'COOLDOWN' ? 429 : 400;
    res.status(status).json({ code: prep.code, error: prep.error });
    return;
  }

  const sent = await sendOtpEmail({
    to: prep.email,
    name: prep.name,
    code: prep.code,
    purpose: 'signup',
  });
  if (!sent.ok) {
    cancelPendingOtp(prep.otpId);
    res.status(sent.code === 'MAILER_NOT_CONFIGURED' ? 503 : 502).json({
      code: sent.code,
      error: sent.error,
    });
    return;
  }

  res.json({
    ok: true,
    email: prep.email,
    expiresInSec: prep.expiresInSec,
    deliveryMode: 'email',
    otpToken: prep.otpToken,
  });
});

app.post('/api/auth/signup/verify-otp', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`otp-ver:${clientIp}`, 20, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak percobaan verifikasi. Coba lagi sebentar.' });
    return;
  }
  const { email, code, otpToken, initialProgress } = req.body ?? {};
  if (typeof email !== 'string' || typeof code !== 'string') {
    res.status(400).json({ error: 'Email dan kode OTP 6 digit wajib diisi.' });
    return;
  }
  const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
  const result = await verifySignupOtpAndCreateUser({
    email,
    code,
    otpToken: typeof otpToken === 'string' ? otpToken : undefined,
    signupIp: clientIp,
    signupDevice: `${uaInfo.browser} · ${uaInfo.os} (${uaInfo.device})`,
    initialProgress,
  });
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  setAuthCookie(req, res, result.token);
  res.status(201).json({ ok: true, user: result.user, token: result.token });
});

app.post('/api/auth/signup/confirm-email-link', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`otp-ver:${clientIp}`, 20, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak percobaan verifikasi. Coba lagi sebentar.' });
    return;
  }
  const { email, verificationToken, initialProgress } = req.body ?? {};
  if (typeof email !== 'string') {
    res.status(400).json({ error: 'Alamat email wajib diisi.' });
    return;
  }
  const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
  const result = await confirmFirebaseEmailVerification({
    email,
    verificationToken: typeof verificationToken === 'string' ? verificationToken : undefined,
    signupIp: clientIp,
    signupDevice: `${uaInfo.browser} · ${uaInfo.os} (${uaInfo.device})`,
    initialProgress,
  });
  if (!result.ok) {
    res.status(400).json({ code: result.code, error: result.error });
    return;
  }
  setAuthCookie(req, res, result.token);
  res.status(201).json({ ok: true, user: result.user, token: result.token });
});

app.post('/api/auth/otp/request-verify', async (req, res) => {
  if (!isSameOriginMutation(req)) {
    res.status(403).json({ error: 'Permintaan lintas origin ditolak.' });
    return;
  }
  const token = extractAuthToken(req);
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  const prep = prepareEmailVerifyOtp(user.id);
  if (!prep.ok) {
    res.status(400).json({ error: prep.error });
    return;
  }
  const sent = await sendOtpEmail({
    to: prep.email,
    name: prep.name,
    code: prep.code,
    purpose: 'verify_email',
  });
  if (!sent.ok) {
    cancelPendingOtp(prep.otpId);
    res.status(sent.code === 'MAILER_NOT_CONFIGURED' ? 503 : 502).json({
      code: sent.code,
      error: sent.error,
    });
    return;
  }
  res.json({ ok: true, email: prep.email, expiresInSec: prep.expiresInSec });
});

app.post('/api/auth/otp/confirm-verify', (req, res) => {
  if (!isSameOriginMutation(req)) {
    res.status(403).json({ error: 'Permintaan lintas origin ditolak.' });
    return;
  }
  const token = extractAuthToken(req);
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  const { code } = req.body ?? {};
  if (typeof code !== 'string') {
    res.status(400).json({ error: 'Kode OTP wajib diisi.' });
    return;
  }
  const result = verifyEmailOtpForUser(user.id, code);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ ok: true, user: result.user });
});

app.post('/api/auth/login', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`login:${clientIp}`, 20, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak percobaan masuk. Coba lagi sebentar.' });
    return;
  }
  const body = req.body ?? {};
  const identifier =
    typeof body.identifier === 'string'
      ? body.identifier
      : typeof body.email === 'string'
        ? body.email
        : typeof body.phone === 'string'
          ? body.phone
          : '';
  const password = body.password;
  if (!identifier.trim() || typeof password !== 'string') {
    res.status(400).json({ error: 'Email atau nomor telepon dan kata sandi wajib diisi.' });
    return;
  }
  const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
  const result = await authenticateByIdentifier(identifier, password, {
    ip: clientIp,
    device: `${uaInfo.browser} · ${uaInfo.os} (${uaInfo.device})`,
  });
  if (!result.ok) {
    const status =
      result.code === 'EMAIL_NOT_REGISTERED' || result.code === 'PHONE_NOT_REGISTERED'
        ? 404
        : result.code === 'NOT_VERIFIED'
          ? 403
          : result.code === 'INVALID_INPUT'
            ? 400
            : 401;
    res.status(status).json({ code: result.code, error: result.error });
    return;
  }
  setAuthCookie(req, res, result.token);
  res.json({ ok: true, user: result.user, token: result.token });
});

app.post('/api/auth/login/request-email-otp', (_req, res) => {
  res.status(403).json({
    code: 'PASSWORD_REQUIRED',
    error: 'Masuk akun wajib menggunakan email/nomor telepon terdaftar dan kata sandi.',
  });
});

app.post('/api/auth/login/verify-email-otp', (_req, res) => {
  res.status(403).json({
    code: 'PASSWORD_REQUIRED',
    error: 'Masuk akun wajib menggunakan email/nomor telepon terdaftar dan kata sandi.',
  });
});

app.post('/api/auth/phone/login', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`phone-login:${clientIp}`, 20, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak percobaan masuk. Coba lagi sebentar.' });
    return;
  }
  const { phone, password } = req.body ?? {};
  if (typeof phone !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Nomor telepon dan kata sandi wajib diisi.' });
    return;
  }
  const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
  const result = await authenticatePhoneUser(phone, password, {
    ip: clientIp,
    device: `${uaInfo.browser} · ${uaInfo.os} (${uaInfo.device})`,
  });
  if (!result.ok) {
    const status =
      result.code === 'PHONE_NOT_REGISTERED'
        ? 404
        : result.code === 'NOT_VERIFIED'
          ? 403
          : result.code === 'INVALID_INPUT'
            ? 400
            : 401;
    res.status(status).json({ code: result.code, error: result.error });
    return;
  }
  setAuthCookie(req, res, result.token);
  res.json({ ok: true, user: result.user, token: result.token });
});

app.post('/api/auth/phone/signup', (_req, res) => {
  res.status(403).json({
    code: 'VERIFICATION_REQUIRED',
    error: 'Pendaftaran menggunakan nomor telepon wajib melewati verifikasi kode OTP 6 digit.',
  });
});

app.post('/api/auth/phone/request-otp', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`phone-otp-req:${clientIp}`, 12, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak permintaan kode verifikasi. Coba lagi sebentar.' });
    return;
  }
  const { mode, phone, name, password, role } = req.body ?? {};
  if (mode === 'login') {
    res.status(403).json({
      code: 'PASSWORD_REQUIRED',
      error: 'Masuk akun wajib menggunakan nomor telepon terdaftar dan kata sandi.',
    });
    return;
  }
  if (mode !== 'signup' || typeof phone !== 'string' || typeof name !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Nama lengkap, nomor telepon, dan kata sandi wajib diisi.' });
    return;
  }
  const prep = preparePhoneOtp({
    mode: 'signup',
    phone,
    name,
    password,
    role: typeof role === 'string' ? role : 'Pelajar SMA',
  });
  if (!prep.ok) {
    const status = prep.code === 'PHONE_EXISTS' ? 409 : prep.code === 'COOLDOWN' ? 429 : 400;
    res.status(status).json({ code: prep.code, error: prep.error });
    return;
  }

  const sent = await sendPhoneOtp({
    toPhone: prep.phone,
    name: prep.name,
    code: prep.code,
    purpose: 'signup',
  });
  if (!sent.ok) {
    cancelPendingOtp(prep.otpId);
    res.status(sent.code === 'PHONE_GATEWAY_NOT_CONFIGURED' ? 503 : 502).json({
      code: sent.code,
      error: sent.error,
    });
    return;
  }
  res.json({
    ok: true,
    phone: prep.phone,
    expiresInSec: prep.expiresInSec,
    deliveryMode: sent.provider === 'fonnte' || sent.provider === 'infobip' ? 'whatsapp' : 'sms',
    otpToken: prep.otpToken,
  });
});

app.post('/api/auth/phone/verify-otp', async (req, res) => {
  const clientIp = extractClientIp(req.headers, req.socket.remoteAddress);
  if (isAuthRateLimited(`phone-otp-ver:${clientIp}`, 20, 60_000)) {
    res.status(429).json({ error: 'Terlalu banyak percobaan verifikasi. Coba lagi sebentar.' });
    return;
  }
  const { mode, phone, code, otpToken, initialProgress } = req.body ?? {};
  if (mode === 'login') {
    res.status(403).json({
      code: 'PASSWORD_REQUIRED',
      error: 'Masuk akun wajib menggunakan nomor telepon terdaftar dan kata sandi.',
    });
    return;
  }
  if (mode !== 'signup' || typeof phone !== 'string' || typeof code !== 'string') {
    res.status(400).json({ error: 'Nomor telepon dan kode verifikasi 6 digit wajib diisi.' });
    return;
  }
  const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
  const result = await verifyPhoneOtp({
    mode: 'signup',
    phone,
    code,
    otpToken: typeof otpToken === 'string' ? otpToken : undefined,
    ip: clientIp,
    device: `${uaInfo.browser} · ${uaInfo.os} (${uaInfo.device})`,
    initialProgress,
  });
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  setAuthCookie(req, res, result.token);
  res.status(201).json({ ok: true, user: result.user, token: result.token });
});

app.post('/api/auth/event', async (req, res) => {
  const fbHeader = req.headers['x-firebase-token'];
  const idToken = typeof fbHeader === 'string' ? fbHeader.trim() : '';
  const verified = await verifyFirebaseToken(idToken);
  if (!verified) {
    res.status(401).json({ error: 'Token Firebase tidak valid.' });
    return;
  }
  const { eventType, role, name, provider } = req.body ?? {};
  const uaInfo = parseUserAgent(req.headers['user-agent'] || '');
  const resolvedProvider =
    provider === 'email' ? 'email' : provider === 'phone' ? 'phone' : 'google';
  const event = recordAuthEvent({
    userId: verified.uid,
    name: typeof name === 'string' && name.trim() ? name : verified.name,
    email: verified.email,
    role: typeof role === 'string' ? role : 'Pelajar SMA',
    provider: resolvedProvider,
    eventType: eventType === 'signup' ? 'signup' : 'login',
    ip: extractClientIp(req.headers, req.socket.remoteAddress),
    device: `${uaInfo.browser} · ${uaInfo.os} (${uaInfo.device})`,
  });
  res.json({ ok: true, event });
});

app.post('/api/auth/logout', (req, res) => {
  const token = extractAuthToken(req);
  revokeSession(token);
  clearAuthCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const token = extractAuthToken(req);
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Belum masuk.' });
    return;
  }
  res.json({ ok: true, user });
});

app.put('/api/auth/profile', (req, res) => {
  const token = extractAuthToken(req);
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  const { name, role } = req.body ?? {};
  const updated = updateUserProfile(user.id, { name, role });
  if (!updated) {
    res.status(404).json({ error: 'Akun tidak ditemukan.' });
    return;
  }
  res.json({ ok: true, user: updated });
});

app.put('/api/auth/password', (req, res) => {
  const token = extractAuthToken(req);
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    res.status(400).json({ error: 'Kata sandi lama dan baru wajib diisi.' });
    return;
  }
  const result = changeUserPassword(user.id, currentPassword, newPassword);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ ok: true });
});

app.put('/api/auth/workspace', (req, res) => {
  const token = extractAuthToken(req);
  const user = getSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  const { progress, bookmarks, savedPlots, notes } = req.body ?? {};
  const updated = syncUserWorkspace(user.id, { progress, bookmarks, savedPlots, notes });
  if (!updated) {
    res.status(404).json({ error: 'Akun tidak ditemukan.' });
    return;
  }
  res.json({ ok: true, user: updated });
});

app.get('/api/leaderboard', (req, res) => {
  const limit = Math.min(25, Math.max(1, Number(req.query.limit) || 10));
  res.json({ entries: getLeaderboard(limit) });
});

app.get('/api/admin/users', requireOwner, (_req, res) => {
  const users = listRegisteredUsers();
  const weekAgo = Date.now() - 7 * 86400000;
  const activeWeek = users.filter((u) => new Date(u.lastLoginAt).getTime() >= weekAgo).length;
  const totalXp = users.reduce((sum, u) => sum + u.xp, 0);
  const roleCounts: Record<string, number> = {};
  for (const u of users) {
    roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
  }
  const topRole = Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  res.json({
    summary: {
      totalUsers: users.length,
      activeWeek,
      totalXp,
      topRole,
      roleCounts,
    },
    users,
  });
});

app.get('/api/admin/auth-events', requireOwner, (req, res) => {
  const limit = Number(req.query.limit ?? 150);
  const events = listAuthEvents(Number.isFinite(limit) ? limit : 150);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaySignups = events.filter((e) => e.eventType === 'signup' && e.createdAt.startsWith(todayStr)).length;
  const todayLogins = events.filter((e) => e.eventType === 'login' && e.createdAt.startsWith(todayStr)).length;
  res.json({
    summary: {
      totalEvents: events.length,
      todaySignups,
      todayLogins,
    },
    events,
  });
});

app.get('/api/admin/auth-events/export.csv', requireOwner, (_req, res) => {
  const events = listAuthEvents(500);
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const header = ['ID Aktivitas', 'ID Pengguna', 'Nama', 'Email', 'Peran', 'Metode', 'Aksi', 'IP', 'Perangkat', 'Waktu'].join(',');
  const rows = events.map((e) =>
    [e.id, e.userId, e.name, e.email, e.role, e.provider, e.eventType, e.ip, e.device, e.createdAt]
      .map(escapeCsv)
      .join(',')
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="mathripay-aktivitas-login-daftar.csv"');
  res.send([header, ...rows].join('\n'));
});

app.get('/api/admin/users/export.csv', requireOwner, (_req, res) => {
  const users = listRegisteredUsers();
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const header = [
    'ID Akun',
    'Nama Lengkap',
    'Email',
    'No. Telepon',
    'Terverifikasi',
    'Peran',
    'Total XP',
    'Topik Dibuka',
    'Sesi Latihan',
    'Rumus Favorit',
    'Grafik Tersimpan',
    'Catatan Topik',
    'IP Pendaftaran',
    'Perangkat Pendaftaran',
    'Tanggal Daftar',
    'Login Terakhir',
  ];
  const rows = users.map((u) =>
    [
      u.id,
      u.name,
      u.email,
      u.phone || '',
      u.emailVerified ? 'Ya' : 'Belum',
      u.role,
      u.xp,
      u.visitedCount,
      u.sessionsCompleted,
      u.bookmarksCount,
      u.savedPlotsCount,
      u.notesCount,
      u.signupIp,
      u.signupDevice,
      u.createdAt,
      u.lastLoginAt,
    ]
      .map(escapeCsv)
      .join(',')
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="mathripay-akun-terdaftar.csv"');
  res.send([header.join(','), ...rows].join('\n'));
});

app.get('/api/admin/backup.json', requireOwner, (_req, res) => {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'mathripay.grafika',
    ownerEmail: OWNER_EMAIL,
    users: listRegisteredUsers(),
    authEvents: listAuthEvents(500),
    visits: loadVisits(),
  };
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="mathripay-database-backup-${new Date().toISOString().slice(0, 10)}.json"`
  );
  res.send(JSON.stringify(payload, null, 2));
});

app.get('/api/admin/users/:id', requireOwner, (req, res) => {
  const user = getRegisteredUserById(req.params.id);
  if (!user) {
    res.status(404).json({ error: 'Akun tidak ditemukan.' });
    return;
  }
  res.json({ ok: true, user });
});

app.patch('/api/admin/users/:id', requireOwner, (req, res) => {
  const { role } = req.body ?? {};
  if (typeof role !== 'string' || !role.trim()) {
    res.status(400).json({ error: 'Peran baru wajib dipilih.' });
    return;
  }
  const updated = updateUserRoleByAdmin(req.params.id, role);
  if (!updated) {
    res.status(404).json({ error: 'Akun tidak ditemukan.' });
    return;
  }
  res.json({ ok: true, user: updated });
});

app.delete('/api/admin/users/:id', requireOwner, (req, res) => {
  const deleted = deleteRegisteredUser(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Akun tidak ditemukan.' });
    return;
  }
  res.json({ ok: true });
});

function buildSeoStatusPayload(req: express.Request) {
  const activeBaseUrl = resolveBaseUrl(req);
  const googleVerification = resolveGoogleVerificationToken();
  const googleHtmlFile = resolveGoogleHtmlFile();
  const canonicalBaseUrl = getSiteSetting('canonical_base_url');
  return {
    ok: true,
    activeBaseUrl,
    defaultSharedUrl: DEFAULT_SHARED_URL,
    googleVerification,
    googleHtmlFile,
    canonicalBaseUrl,
    sitemapUrl: `${activeBaseUrl}/sitemap.xml`,
    robotsUrl: `${activeBaseUrl}/robots.txt`,
    indexedRoutesCount: getSitemapRoutes().length,
    topicCount: TOPICS.length,
    questionCount: QUESTIONS.length,
  };
}

app.get('/api/admin/seo', requireOwner, (req, res) => {
  res.json(buildSeoStatusPayload(req));
});

app.put('/api/admin/seo', requireOwner, (req, res) => {
  const body = req.body ?? {};
  let verification = typeof body.googleVerification === 'string' ? body.googleVerification.trim() : '';
  const metaMatch = verification.match(/content=["']([^"']+)["']/i);
  if (metaMatch?.[1]) {
    verification = metaMatch[1].trim();
  }
  verification = verification.slice(0, 128);

  let rawHtmlFile = typeof body.googleHtmlFile === 'string' ? body.googleHtmlFile.trim() : '';
  const fileContentMatch = rawHtmlFile.match(/(google[a-zA-Z0-9_-]{4,64}\.html)/i);
  if (fileContentMatch?.[1]) {
    rawHtmlFile = fileContentMatch[1];
  } else {
    rawHtmlFile = rawHtmlFile.replace(/^\/+/, '');
  }
  if (rawHtmlFile && !/^google[a-zA-Z0-9_-]{4,64}\.html$/.test(rawHtmlFile)) {
    res.status(400).json({
      error: 'Format nama file verifikasi HTML tidak valid. Contoh: google1234567890abcdef.html',
    });
    return;
  }

  const rawCanonical = typeof body.canonicalBaseUrl === 'string' ? body.canonicalBaseUrl.trim().replace(/\/+$/, '') : '';
  if (rawCanonical && !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(rawCanonical)) {
    res.status(400).json({
      error: 'URL kanonik harus diawali https:// atau http:// dan valid.',
    });
    return;
  }

  setSiteSetting('google_site_verification', verification);
  setSiteSetting('google_html_file', rawHtmlFile);
  setSiteSetting('canonical_base_url', rawCanonical);
  res.json(buildSeoStatusPayload(req));
});

app.get('/api/admin/otp-gateway', requireOwner, (_req, res) => {
  res.json({ ok: true, gateway: getAdminOtpGatewayStatus() });
});

app.put('/api/admin/otp-gateway', requireOwner, (req, res) => {
  const result = saveOtpGatewaySettings((req.body ?? {}) as Record<string, unknown>);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ ok: true, gateway: result.status });
});

app.post('/api/admin/otp-gateway/test', requireOwner, async (req, res) => {
  const { channel, target } = req.body ?? {};
  if (channel !== 'email' && channel !== 'phone') {
    res.status(400).json({ error: 'Pilih kanal uji coba email atau phone.' });
    return;
  }
  if (typeof target !== 'string' || !target.trim()) {
    res.status(400).json({ error: 'Tujuan pengiriman uji coba wajib diisi.' });
    return;
  }

  const testCode = String(crypto.randomInt(100000, 1000000));
  if (channel === 'email') {
    const cleanEmail = target.trim().toLowerCase().slice(0, 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Format alamat email tujuan uji coba tidak valid.' });
      return;
    }
    const sent = await sendOtpEmail({
      to: cleanEmail,
      name: 'Pengelola',
      code: testCode,
      purpose: 'verify_email',
    });
    if (!sent.ok) {
      res.status(sent.code === 'MAILER_NOT_CONFIGURED' ? 503 : 502).json({
        code: sent.code,
        error: sent.error,
      });
      return;
    }
    res.json({
      ok: true,
      provider: sent.provider,
      message: `Email uji coba berisi kode 6 digit berhasil dikirim ke ${cleanEmail} via ${sent.provider.toUpperCase()}.`,
    });
    return;
  }

  const normalizedPhone = normalizePhone(target);
  if (!normalizedPhone) {
    res.status(400).json({ error: 'Format nomor WhatsApp tujuan uji coba tidak valid (contoh: 081234567890).' });
    return;
  }
  const sent = await sendPhoneOtp({
    toPhone: normalizedPhone,
    name: 'Pengelola',
    code: testCode,
    purpose: 'signup',
  });
  if (!sent.ok) {
    res.status(sent.code === 'PHONE_GATEWAY_NOT_CONFIGURED' ? 503 : 502).json({
      code: sent.code,
      error: sent.error,
    });
    return;
  }
  res.json({
    ok: true,
    provider: sent.provider,
    message: `Pesan WhatsApp uji coba berisi kode 6 digit berhasil dikirim ke ${normalizedPhone} via ${sent.provider.toUpperCase()}.`,
  });
});

app.get('/api/admin/seo/probe', requireOwner, async (req, res) => {
  const canonical = getSiteSetting('canonical_base_url').trim().replace(/\/+$/, '');
  const queryUrl = typeof req.query.url === 'string' ? req.query.url.trim().replace(/\/+$/, '') : '';
  const targetUrl =
    queryUrl && /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(queryUrl)
      ? queryUrl
      : canonical || DEFAULT_SHARED_URL;

  const googleVerification = resolveGoogleVerificationToken();
  const googleHtmlFile = resolveGoogleHtmlFile();

  const probeFetch = async (url: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const resp = await fetch(url, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        },
      });
      const location = resp.headers.get('location') || '';
      const setCookie = resp.headers.get('set-cookie') || '';
      const text = resp.status >= 200 && resp.status < 300 ? await resp.text() : '';
      return { status: resp.status, location, setCookie, text, error: '' };
    } catch (err) {
      return {
        status: 0,
        location: '',
        setCookie: '',
        text: '',
        error: err instanceof Error ? err.message : 'Gagal menghubungi URL target.',
      };
    } finally {
      clearTimeout(timer);
    }
  };

  const home = await probeFetch(`${targetUrl}/`);
  const sitemap = await probeFetch(`${targetUrl}/sitemap.xml`);
  const htmlFile = googleHtmlFile ? await probeFetch(`${targetUrl}/${googleHtmlFile}`) : null;

  const isAuthRedirect = (r: { status: number; location: string; setCookie: string }) =>
    r.status >= 300 &&
    r.status < 400 &&
    (/__cookie_check\.html|accounts\.google\.com|aistudio/i.test(r.location) ||
      /aistudio_auth_flow/i.test(r.setCookie));

  const authGateDetected = isAuthRedirect(home) || isAuthRedirect(sitemap);
  const publicAccessible = home.status === 200 && !authGateDetected;
  const sitemapOk = sitemap.status === 200 && /<urlset/i.test(sitemap.text);
  const verificationTokens = googleVerification
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const metaTagMatched = Boolean(
    verificationTokens.length > 0 &&
      home.status === 200 &&
      verificationTokens.some((t) => home.text.includes(`content="${t}"`))
  );
  const verificationFileMatched = Boolean(
    googleHtmlFile &&
      htmlFile &&
      htmlFile.status === 200 &&
      htmlFile.text.includes(`google-site-verification: ${googleHtmlFile}`)
  );

  let diagnosis = '';
  if (home.error) {
    diagnosis = `Server gagal menjangkau ${targetUrl}: ${home.error}`;
  } else if (authGateDetected) {
    diagnosis =
      'URL ini membalas HTTP 302 (mengalihkan Googlebot & pengunjung tamu ke halaman cek cookie/login AI Studio). Inilah penyebab Google Search Console menampilkan "File verifikasi Anda mempunyai konten yang salah". Agar muncul di Google Search, aktifkan akses publik tanpa login di pengaturan Share atau deploy ke hosting publik (Cloud Run --allow-unauthenticated / Railway / Render / domain kustom).';
  } else if (!publicAccessible) {
    diagnosis = `URL target membalas status HTTP ${home.status}. Pastikan layanan web publik sudah aktif dan tidak dialihkan.`;
  } else if (googleHtmlFile && !verificationFileMatched) {
    diagnosis = `Halaman utama terbuka (HTTP 200), namun /${googleHtmlFile} membalas HTTP ${htmlFile?.status ?? 0}. Pastikan perubahan terbaru sudah dipublikasikan atau isi file verifikasi ditanam langsung di build server.`;
  } else if (!googleVerification && !googleHtmlFile) {
    diagnosis =
      'URL sudah terbuka untuk publik (HTTP 200) dan dapat dirayapi Googlebot! Silakan masukkan Tag HTML atau File HTML verifikasi Google Search Console pada formulir.';
  } else {
    diagnosis =
      'URL terbuka penuh untuk publik (HTTP 200), Sitemap aktif, dan kode verifikasi Google terdeteksi valid. Anda siap klik Verifikasi & Kirim Sitemap di Google Search Console.';
  }

  res.json({
    ok: true,
    targetUrl,
    checkedAt: new Date().toISOString(),
    homeStatus: home.status,
    homeLocation: home.location,
    authGateDetected,
    publicAccessible,
    sitemapStatus: sitemap.status,
    sitemapOk,
    googleVerificationConfigured: Boolean(googleVerification),
    metaTagMatched,
    googleHtmlFile,
    verificationFileStatus: htmlFile ? htmlFile.status : null,
    verificationFileMatched,
    diagnosis,
  });
});

app.post('/api/visits/track', async (req, res) => {
  const ua = req.headers['user-agent'] || '';
  if (/Googlebot|bingbot|Baiduspider|DuckDuckBot|Slurp|YandexBot|Applebot|facebookexternalhit|Twitterbot|WhatsApp/i.test(ua)) {
    res.json({ ok: true, ignoredBot: true });
    return;
  }

  const body = req.body ?? {};
  const sessionId = typeof body.sessionId === 'string' ? body.sessionId : '';
  const visitPath = typeof body.path === 'string' ? body.path : '/';
  const referrer = typeof body.referrer === 'string' ? body.referrer : '';
  const timezone = typeof body.timezone === 'string' ? body.timezone : '';
  const screen = typeof body.screen === 'string' ? body.screen : '';
  const maxTouchPoints = typeof body.maxTouchPoints === 'number' ? body.maxTouchPoints : 0;
  const language =
    typeof body.language === 'string'
      ? body.language
      : typeof req.headers['accept-language'] === 'string'
        ? req.headers['accept-language'].split(',')[0]
        : 'id';

  let authUserId = '';
  let authEmail = '';
  let authRole = '';
  let userName = '';

  const serverToken = extractAuthToken(req);
  if (serverToken) {
    const serverUser = getSessionUser(serverToken);
    if (serverUser) {
      authUserId = serverUser.id;
      authEmail = serverUser.email || serverUser.phone || '';
      authRole = serverUser.role;
      userName = serverUser.name;
    }
  } else {
    const fbHeader = req.headers['x-firebase-token'];
    const fbToken = typeof fbHeader === 'string' ? fbHeader.trim() : '';
    if (fbToken) {
      const fbVerified = await verifyFirebaseToken(fbToken);
      if (fbVerified) {
        authUserId = fbVerified.uid;
        authEmail = fbVerified.email;
        userName = fbVerified.name;
      }
    }
  }

  recordVisit({
    sessionId,
    path: visitPath,
    referrer,
    timezone,
    screen,
    language,
    maxTouchPoints,
    authUserId,
    authEmail,
    authRole,
    userName,
    userAgent: ua,
    ip: extractClientIp(req.headers, req.socket.remoteAddress),
  });

  res.json({ ok: true });
});

app.post('/api/visits/identify', requireOwner, (req, res) => {
  const { sessionId, visitorName, visitorNote } = req.body ?? {};
  if (typeof sessionId !== 'string' || !sessionId.trim()) {
    res.status(400).json({ error: 'sessionId wajib diisi.' });
    return;
  }
  let updated = identifyVisitor(
    sessionId.trim(),
    typeof visitorName === 'string' ? visitorName : '',
    typeof visitorNote === 'string' ? visitorNote : ''
  );
  if (!updated) {
    updated = recordVisit({
      sessionId: sessionId.trim(),
      path: '/kelola-studio-rifai',
      visitorName: typeof visitorName === 'string' ? visitorName : '',
      visitorNote: typeof visitorNote === 'string' ? visitorNote : '',
      userAgent: req.headers['user-agent'] || '',
      ip: extractClientIp(req.headers, req.socket.remoteAddress),
    });
  }
  res.json({ ok: true, visit: updated });
});

app.get('/api/visits', requireOwner, (_req, res) => {
  const visits = loadVisits();
  const nowMs = Date.now();
  const onlineThresholdMs = 3 * 60 * 1000;

  const totalHits = visits.reduce((sum, v) => sum + v.hitCount, 0);
  const activeNow = visits.filter((v) => nowMs - new Date(v.lastSeenAt).getTime() <= onlineThresholdMs).length;

  const pageCounts: Record<string, number> = {};
  const deviceCounts: Record<string, number> = { Desktop: 0, Mobile: 0, Tablet: 0 };
  const dailyMap: Record<string, { date: string; visitors: number; hits: number }> = {};

  for (let i = 6; i >= 0; i--) {
    const d = new Date(nowMs - i * 86400000).toISOString().slice(0, 10);
    dailyMap[d] = { date: d, visitors: 0, hits: 0 };
  }

  for (const v of visits) {
    deviceCounts[v.device] = (deviceCounts[v.device] || 0) + 1;
    for (const p of v.pagesVisited) {
      pageCounts[p] = (pageCounts[p] || 0) + 1;
    }
    const dayKey = v.lastSeenAt.slice(0, 10);
    if (dailyMap[dayKey]) {
      dailyMap[dayKey].visitors += 1;
      dailyMap[dayKey].hits += v.hitCount;
    }
  }

  const topPages = Object.entries(pageCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([page, count]) => ({ page, count }));

  res.json({
    summary: {
      uniqueVisitors: visits.length,
      totalHits,
      activeNow,
      topPage: topPages[0]?.page || '/',
      deviceCounts,
      topPages,
      daily: Object.values(dailyMap),
    },
    visits,
  });
});

app.get('/api/visits/export.csv', requireOwner, (_req, res) => {
  const visits = loadVisits();
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const header = [
    'ID Sesi',
    'Nama Pengunjung',
    'Email Akun',
    'Peran Akun',
    'Catatan',
    'Alamat IP',
    'Perangkat',
    'OS',
    'Browser',
    'Zona Waktu',
    'Layar',
    'Referrer',
    'Halaman Terakhir',
    'Total Halaman',
    'Total Kunjungan',
    'Pertama Berkunjung',
    'Aktivitas Terakhir',
  ].join(',');

  const rows = visits.map((v) =>
    [
      v.sessionId,
      v.visitorName || 'Anonim',
      v.authEmail || 'Belum login',
      v.authRole || 'Pengunjung',
      v.visitorNote || '',
      v.ip,
      v.device,
      v.os,
      v.browser,
      v.timezone,
      v.screen,
      v.referrer,
      v.path,
      v.pagesVisited.join(' | '),
      v.hitCount,
      v.firstSeenAt,
      v.lastSeenAt,
    ]
      .map(escapeCsv)
      .join(',')
  );

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="mathripay-pengunjung.csv"');
  res.send([header, ...rows].join('\n'));
});

app.delete('/api/visits', requireOwner, (_req, res) => {
  clearVisits();
  res.json({ ok: true });
});

app.get('/api/questions', (req, res) => {
  const topic = typeof req.query.topic === 'string' ? req.query.topic.trim() : '';
  const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty.trim() : '';
  const rawLimit = Number(req.query.limit ?? 10);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.floor(rawLimit)), 30) : 10;

  let pool = QUESTIONS;
  if (topic) {
    pool = pool.filter((q) => q.topic === topic);
  }
  if (difficulty && difficulty !== 'semua') {
    pool = pool.filter((q) => q.difficulty === difficulty);
  }

  // Fisher-Yates shuffle
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const selected = shuffled.slice(0, limit).map(({ answer: _a, explanation: _e, ...pub }) => pub);
  res.json(selected);
});

app.post('/api/questions/check', (req, res) => {
  const { id, answer } = req.body ?? {};
  const item = QUESTIONS.find((q) => q.id === id);
  if (!item) {
    res.status(404).json({ error: 'Soal tidak ditemukan.' });
    return;
  }

  const correct = Number(answer) === item.answer;
  const xpEarned = correct
    ? item.difficulty === 'tantangan'
      ? 20
      : item.difficulty === 'menengah'
        ? 15
        : 10
    : 0;

  res.json({
    correct,
    answer: item.answer,
    explanation: item.explanation,
    xpEarned,
  });
});

app.get('/api/stats', (_req, res) => {
  const byTopic: Record<string, number> = {};
  for (const q of QUESTIONS) {
    byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  }
  res.json({
    totalQuestions: QUESTIONS.length,
    byTopic,
  });
});

app.get('/api/seo/topic/:id', (req, res) => {
  const topicId = String(req.params.id || '').trim();
  const topic = byId[topicId];
  if (!topic) {
    res.status(404).json({ error: 'Topik tidak ditemukan.' });
    return;
  }
  const base = resolveBaseUrl(req);
  const seo = buildRouteSeo(`/materi/${topic.id}`, base);
  res.json({
    title: seo.title,
    description: seo.description,
    canonical: `${base}/materi/${topic.id}`,
    jsonLd: seo.jsonLd,
  });
});

app.get('/api/monetization/config', (_req, res) => {
  res.json(getPublicMonetizationConfig());
});

app.post('/api/affiliates/click', (req, res) => {
  const { itemId, sourcePath } = req.body ?? {};
  if (typeof itemId !== 'string' || !itemId.trim()) {
    res.status(400).json({ error: 'itemId wajib diisi.' });
    return;
  }
  recordAffiliateClick(
    itemId.trim().slice(0, 64),
    typeof sourcePath === 'string' ? sourcePath : '/',
    typeof req.headers.referer === 'string' ? req.headers.referer : ''
  );
  res.json({ ok: true });
});

app.post('/api/payments/create', async (req, res) => {
  const {
    productId,
    buyerName,
    buyerEmail,
    buyerWhatsapp,
    companyName,
    paymentMethod,
    customAmountIdr,
    notes,
  } = req.body ?? {};
  if (typeof productId !== 'string' || typeof buyerName !== 'string') {
    res.status(400).json({ error: 'Produk dan nama pemesan wajib diisi.' });
    return;
  }
  const allowedMethods = new Set([
    'qris',
    'transfer_bank',
    'va_bca',
    'va_mandiri',
    'va_bni',
    'ewallet_gopay',
    'gateway_link',
  ]);
  const safeMethod =
    typeof paymentMethod === 'string' && allowedMethods.has(paymentMethod)
      ? (paymentMethod as
          | 'qris'
          | 'transfer_bank'
          | 'va_bca'
          | 'va_mandiri'
          | 'va_bni'
          | 'ewallet_gopay'
          | 'gateway_link')
      : 'qris';
  const result = await createCheckoutOrder(resolveBaseUrl(req), {
    productId,
    buyerName,
    buyerEmail: typeof buyerEmail === 'string' ? buyerEmail : '',
    buyerWhatsapp: typeof buyerWhatsapp === 'string' ? buyerWhatsapp : '',
    companyName: typeof companyName === 'string' ? companyName : '',
    paymentMethod: safeMethod,
    customAmountIdr: typeof customAmountIdr === 'number' || typeof customAmountIdr === 'string' ? Number(customAmountIdr) : undefined,
    notes: typeof notes === 'string' ? notes : '',
  });
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.status(201).json(result);
});

app.get('/api/payments/orders/:id', (req, res) => {
  const order = getPaymentOrderById(String(req.params.id || '').trim());
  if (!order) {
    res.status(404).json({ error: 'Invoice tidak ditemukan.' });
    return;
  }
  res.json({
    ok: true,
    order: {
      id: order.id,
      productId: order.productId,
      productTitle: order.productTitle,
      category: order.category,
      buyerName: order.buyerName,
      companyName: order.companyName,
      amountIdr: order.amountIdr,
      paymentMethod: order.paymentMethod,
      gatewayProvider: order.gatewayProvider,
      gatewayRef: order.gatewayRef,
      checkoutUrl: order.checkoutUrl,
      status: order.status,
      createdAt: order.createdAt,
      paidAt: order.paidAt,
    },
  });
});

app.get('/api/payments/entitlement', async (req, res) => {
  let email = '';
  let verifiedOwner = false;
  const serverToken = extractAuthToken(req);
  if (serverToken) {
    const user = getSessionUser(serverToken);
    if (user?.email) email = user.email;
  } else {
    const fbHeader = req.headers['x-firebase-token'];
    const fbToken = typeof fbHeader === 'string' ? fbHeader.trim() : '';
    if (fbToken) {
      const verified = await verifyFirebaseToken(fbToken);
      if (verified?.email) {
        email = verified.email;
        verifiedOwner = verified.email === OWNER_EMAIL && verified.emailVerified;
      }
    }
  }
  const isPro = Boolean(verifiedOwner || (email && hasPaidProOrder(email)));
  res.json({ ok: true, isPro, email: email || null });
});

app.post('/api/payments/webhook/midtrans', (req, res) => {
  const result = handleMidtransWebhook((req.body ?? {}) as Record<string, unknown>);
  res.status(result.status).json({ ok: result.ok, message: result.message });
});

app.post('/api/payments/webhook/xendit', (req, res) => {
  const tokenHeader = req.headers['x-callback-token'];
  const callbackToken = typeof tokenHeader === 'string' ? tokenHeader.trim() : '';
  const result = handleXenditWebhook(callbackToken, (req.body ?? {}) as Record<string, unknown>);
  res.status(result.status).json({ ok: result.ok, message: result.message });
});

app.get('/api/admin/monetization', requireOwner, (_req, res) => {
  const config = getPublicMonetizationConfig();
  const orders = listPaymentOrders(250);
  const affiliateClicks = getAffiliateClickSummary();
  const paidOrders = orders.filter((o) => o.status === 'paid');
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const paidRevenueIdr = paidOrders.reduce((s, o) => s + o.amountIdr, 0);
  res.json({
    ok: true,
    config,
    orders,
    affiliateClicks,
    summary: {
      totalOrders: orders.length,
      paidCount: paidOrders.length,
      pendingCount: pendingOrders.length,
      paidRevenueIdr,
      totalAffiliateClicks: affiliateClicks.totalClicks,
    },
  });
});

app.put('/api/admin/monetization', requireOwner, (req, res) => {
  const updated = saveMonetizationConfig((req.body ?? {}) as Record<string, unknown>);
  res.json({ ok: true, config: updated });
});

app.patch('/api/admin/orders/:id', requireOwner, (req, res) => {
  const id = String(req.params.id || '').trim();
  const { status, notes } = req.body ?? {};
  if (!['pending', 'paid', 'expired', 'cancelled'].includes(String(status))) {
    res.status(400).json({ error: 'Status pesanan tidak valid.' });
    return;
  }
  const updated = updatePaymentOrderStatus(
    id,
    status as 'pending' | 'paid' | 'expired' | 'cancelled',
    typeof notes === 'string' ? { notes: notes.slice(0, 240) } : undefined
  );
  if (!updated) {
    res.status(404).json({ error: 'Pesanan tidak ditemukan.' });
    return;
  }
  res.json({ ok: true, order: updated });
});

app.get('/api/admin/orders/export.csv', requireOwner, (_req, res) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="mathripay-pesanan-pembayaran.csv"');
  res.send(buildOrdersCsv());
});

async function start() {
  const distDir = resolveProjectFile('dist');
  const distIndex = path.join(distDir, 'index.html');
  const devIndex = resolveProjectFile('index.html');
  const wantsDev =
    process.env.NODE_ENV !== 'production' &&
    (process.env.npm_lifecycle_event === 'dev' || !fs.existsSync(distIndex));

  let viteServer: Awaited<ReturnType<(typeof import('vite'))['createServer']>> | null = null;
  if (!process.env.VERCEL && wantsDev) {
    try {
      const vitePkg = 'vite';
      const { createServer: createViteServer } = (await import(
        /* @vite-ignore */ vitePkg
      )) as typeof import('vite');
      viteServer = await createViteServer({
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: 'custom',
      });
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const transformed = await viteServer!.transformRequest('/@vite/client');
          if (!transformed?.code) {
            next();
            return;
          }
          const safeCode = transformed.code.replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR disabled in AI Studio middleware mode */'
          );
          res.type('application/javascript; charset=utf-8').send(safeCode);
        } catch (err) {
          next(err);
        }
      });
      app.use(viteServer.middlewares);
    } catch {
      viteServer = null;
    }
  }

  if (!viteServer) {
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          const baseName = path.basename(filePath);
          if (
            baseName === 'sw.js' ||
            baseName === 'registerSW.js' ||
            baseName === 'manifest.webmanifest' ||
            baseName === 'index.html'
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
  }

  registerSsrHtmlHandler(viteServer, devIndex, distIndex);

  const listenPort = viteServer ? 3000 : PORT;
  app.listen(listenPort, '0.0.0.0', () => {
    console.log(
      `mathripay.grafika server running at http://0.0.0.0:${listenPort} (${viteServer ? 'dev' : 'production'})`
    );
  });
}

function registerSsrHtmlHandler(
  viteServer: Awaited<ReturnType<(typeof import('vite'))['createServer']>> | null,
  devIndex: string,
  distIndex: string
) {
  app.get('*', async (req, res, next) => {
    try {
      const reqPath = req.path || '/';
      if (reqPath.startsWith('/api/')) {
        res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
        return;
      }
      const base = resolveBaseUrl(req);
      const verificationToken = resolveGoogleVerificationToken();
      const applyLegacyDeindex = (html: string): string => {
        if (!isLegacyAiStudioHost(req)) return html;
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
        return html.replace(
          /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
          '<meta name="robots" content="noindex, nofollow, noarchive" />'
        );
      };
      if (viteServer) {
        const template = fs.readFileSync(devIndex, 'utf-8');
        const transformed = await viteServer.transformIndexHtml(req.originalUrl, template);
        const seoHtml = applyLegacyDeindex(injectSeoHtml(transformed, reqPath, base, verificationToken));
        res
          .status(200)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          })
          .end(seoHtml);
        return;
      }

      const templatePath = [distIndex, resolveProjectFile('dist-server', 'index.html'), resolveProjectFile('dist', 'index.html')].find(
        (p) => fs.existsSync(p)
      );
      if (templatePath) {
        const template = fs.readFileSync(templatePath, 'utf-8');
        const seoHtml = applyLegacyDeindex(injectSeoHtml(template, reqPath, base, verificationToken));
        res
          .status(200)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          })
          .end(seoHtml);
      } else {
        res.status(404).send('Build output tidak ditemukan. Jalankan npm run build terlebih dahulu.');
      }
    } catch (err) {
      next(err);
    }
  });
}

if (process.env.VERCEL) {
  registerSsrHtmlHandler(
    null,
    resolveProjectFile('index.html'),
    resolveProjectFile('dist-server', 'index.html')
  );
} else {
  start();
}

export default app;
