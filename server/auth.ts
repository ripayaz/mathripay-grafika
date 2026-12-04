import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from './db.ts';
import { getPasswordValidationError } from '../src/lib/passwordPolicy.ts';

const __authFilename = fileURLToPath(import.meta.url);
const __authDirname = path.dirname(__authFilename);

export interface UserProgressData {
  xp: number;
  streak: {
    count: number;
    lastDay: string | null;
  };
  visited: Record<string, boolean>;
  topics: Record<string, { answered: number; right: number }>;
  sessionsCompleted: number;
}

export interface SavedPlot {
  id: string;
  title: string;
  exprs: string[];
  createdAt: string;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  signupIp: string;
  signupDevice: string;
  createdAt: string;
  lastLoginAt: string;
  emailVerified: boolean;
  progress: UserProgressData;
  bookmarks: string[];
  savedPlots: SavedPlot[];
  notes: Record<string, string>;
}

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  role: string;
  xp: number;
  visitedCount: number;
  sessionsCompleted: number;
  bookmarksCount: number;
  savedPlotsCount: number;
  notesCount: number;
  signupIp: string;
  signupDevice: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  role: string;
  xp: number;
  visitedCount: number;
  streakCount: number;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  password_hash: string;
  signup_ip: string;
  signup_device: string;
  created_at: string;
  last_login_at: string;
  progress_json: string;
  bookmarks_json: string;
  saved_plots_json: string;
  notes_json: string;
  email_verified?: number;
}

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 45 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OWNER_EMAIL = 'ahmadrifai7508@gmail.com';

const DEFAULT_PROGRESS: UserProgressData = {
  xp: 0,
  streak: { count: 0, lastDay: null },
  visited: {},
  topics: {},
  sessionsCompleted: 0,
};

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function hashOtp(code: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(code, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

function verifyOtpHash(code: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(code, salt, 32);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

const EPHEMERAL_OTP_SECRET = crypto.randomBytes(32).toString('hex');
const pendingPlainPasswords = new Map<string, { password: string; exp: number }>();

function getOtpSigningKey(): string {
  const envKey =
    process.env.AUTH_SECRET?.trim() ||
    process.env.SESSION_SECRET?.trim() ||
    process.env.VERCEL_PROJECT_ID?.trim() ||
    process.env.VERCEL_URL?.trim();
  if (envKey) {
    return crypto.createHash('sha256').update(`mathripay-otp-v1:${envKey}`).digest('hex');
  }
  return EPHEMERAL_OTP_SECRET;
}

function getCipherKey(): Buffer {
  return crypto.createHash('sha256').update(getOtpSigningKey()).digest();
}

function encryptPendingPassword(password: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getCipherKey(), iv);
  const encrypted = Buffer.concat([cipher.update(password, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${encrypted.toString('base64url')}.${tag.toString('base64url')}`;
}

function decryptPendingPassword(encoded: string | undefined): string {
  if (!encoded || typeof encoded !== 'string') return '';
  const parts = encoded.split('.');
  if (parts.length !== 3) return '';
  try {
    const iv = Buffer.from(parts[0], 'base64url');
    const data = Buffer.from(parts[1], 'base64url');
    const tag = Buffer.from(parts[2], 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getCipherKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}

function rememberPendingPassword(otpId: string, password: string, exp: number) {
  const now = Date.now();
  for (const [k, v] of pendingPlainPasswords.entries()) {
    if (v.exp <= now) pendingPlainPasswords.delete(k);
  }
  pendingPlainPasswords.set(otpId, { password, exp });
}

function peekPendingPassword(otpId?: string, encPw?: string): string {
  if (otpId) {
    const entry = pendingPlainPasswords.get(otpId);
    if (entry && entry.exp > Date.now()) {
      return entry.password;
    }
  }
  return decryptPendingPassword(encPw);
}

function takePendingPassword(otpId?: string, encPw?: string): string {
  const pw = peekPendingPassword(otpId, encPw);
  if (otpId) pendingPlainPasswords.delete(otpId);
  return pw;
}

let cachedFirebaseKey: string | null = null;
function getFirebaseApiKey(): string {
  if (cachedFirebaseKey !== null) return cachedFirebaseKey;
  const candidates = [
    path.resolve(__authDirname, '..', 'firebase-applet-config.json'),
    path.resolve(__authDirname, 'firebase-applet-config.json'),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const cfg = JSON.parse(fs.readFileSync(candidate, 'utf-8')) as { apiKey?: string };
        if (cfg.apiKey) {
          cachedFirebaseKey = cfg.apiKey;
          return cachedFirebaseKey;
        }
      }
    } catch {
      // ignore
    }
  }
  cachedFirebaseKey = '';
  return '';
}

function phoneToFirebaseEmail(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return `tel.${digits}@phone.mathripay.app`;
}

function encodeDisplayMeta(name: string, role: string, pending = false): string {
  if (pending) {
    return `${name.slice(0, 50)} | ${role.slice(0, 35)} | pending`;
  }
  return `${name.slice(0, 60)} | ${role.slice(0, 40)}`;
}

function decodeDisplayMeta(
  raw: string | undefined,
  fallbackName: string
): { name: string; role: string; pending: boolean } {
  if (!raw || !raw.trim()) return { name: fallbackName, role: 'Pelajar SMA', pending: false };
  let text = raw.trim();
  let pending = false;
  if (text.endsWith(' | pending')) {
    pending = true;
    text = text.slice(0, -' | pending'.length).trim();
  }
  const idx = text.lastIndexOf(' | ');
  if (idx === -1) return { name: text.slice(0, 60) || fallbackName, role: 'Pelajar SMA', pending };
  const n = text.slice(0, idx).trim().slice(0, 60) || fallbackName;
  const r = text.slice(idx + 3).trim().slice(0, 40) || 'Pelajar SMA';
  return { name: n, role: r, pending };
}

async function firebaseLookupEmailVerified(apiKey: string, idToken: string): Promise<boolean> {
  if (!apiKey || !idToken) return false;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return false;
    const data = (await resp.json().catch(() => ({}))) as {
      users?: Array<{ emailVerified?: boolean }>;
    };
    return Boolean(data.users?.[0]?.emailVerified);
  } catch {
    return false;
  }
}

async function firebaseUpdateDisplayMeta(
  apiKey: string,
  idToken: string,
  name: string,
  role: string,
  pending = false
): Promise<void> {
  if (!apiKey || !idToken) return;
  await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idToken,
        displayName: encodeDisplayMeta(name, role, pending),
        returnSecureToken: false,
      }),
    }
  ).catch(() => {});
}

async function firebaseSignUpAccount(
  email: string,
  password: string,
  name: string,
  role: string,
  pending = false
): Promise<{ ok: true; uid: string; idToken: string } | { ok: false; code: 'EMAIL_EXISTS' | 'UNAVAILABLE' }> {
  const apiKey = getFirebaseApiKey();
  if (!apiKey || !password) return { ok: false, code: 'UNAVAILABLE' };
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      }
    );
    const data = (await resp.json().catch(() => ({}))) as {
      localId?: string;
      idToken?: string;
      error?: { message?: string };
    };
    if (!resp.ok) {
      const msg = data.error?.message || '';
      if (msg.includes('EMAIL_EXISTS')) {
        return { ok: false, code: 'EMAIL_EXISTS' };
      }
      return { ok: false, code: 'UNAVAILABLE' };
    }
    if (data.idToken) {
      await firebaseUpdateDisplayMeta(apiKey, data.idToken, name, role, pending);
    }
    return data.localId && data.idToken
      ? { ok: true, uid: data.localId, idToken: data.idToken }
      : { ok: false, code: 'UNAVAILABLE' };
  } catch {
    return { ok: false, code: 'UNAVAILABLE' };
  }
}

async function firebaseSignInAccount(
  email: string,
  password: string
): Promise<
  | { ok: true; uid: string; idToken: string; name: string; role: string; pending: boolean; emailVerified: boolean }
  | { ok: false; code: 'NOT_FOUND' | 'WRONG_PASSWORD' | 'UNAVAILABLE' }
> {
  const apiKey = getFirebaseApiKey();
  if (!apiKey) return { ok: false, code: 'UNAVAILABLE' };
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      }
    );
    const data = (await resp.json().catch(() => ({}))) as {
      localId?: string;
      idToken?: string;
      displayName?: string;
      error?: { message?: string };
    };
    if (!resp.ok) {
      const msg = data.error?.message || '';
      if (msg.includes('EMAIL_NOT_FOUND')) {
        return { ok: false, code: 'NOT_FOUND' };
      }
      if (msg.includes('INVALID_PASSWORD') || msg.includes('INVALID_LOGIN_CREDENTIALS')) {
        return { ok: false, code: 'WRONG_PASSWORD' };
      }
      return { ok: false, code: 'UNAVAILABLE' };
    }
    const meta = decodeDisplayMeta(data.displayName, email.split('@')[0] || 'Pengguna');
    const emailVerified = data.idToken ? await firebaseLookupEmailVerified(apiKey, data.idToken) : false;
    if (meta.pending && emailVerified && data.idToken) {
      await firebaseUpdateDisplayMeta(apiKey, data.idToken, meta.name, meta.role, false);
    }
    return data.localId && data.idToken
      ? {
          ok: true,
          uid: data.localId,
          idToken: data.idToken,
          name: meta.name,
          role: meta.role,
          pending: meta.pending,
          emailVerified,
        }
      : { ok: false, code: 'UNAVAILABLE' };
  } catch {
    return { ok: false, code: 'UNAVAILABLE' };
  }
}

interface SignedOtpEnvelope {
  purpose: 'signup' | 'phone_signup';
  target: string;
  name: string;
  role: string;
  passwordHash: string;
  encPw?: string;
  otpHash: string;
  exp: number;
}

function signOtpEnvelope(payload: SignedOtpEnvelope): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getOtpSigningKey()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyOtpEnvelope(token: string | undefined): SignedOtpEnvelope | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', getOtpSigningKey()).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SignedOtpEnvelope;
    if (!parsed || typeof parsed.target !== 'string' || typeof parsed.otpHash !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeProgress(raw: Partial<UserProgressData> | undefined): UserProgressData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS, streak: { count: 0, lastDay: null }, visited: {}, topics: {} };
  }
  const visited: Record<string, boolean> = {};
  if (raw.visited && typeof raw.visited === 'object') {
    for (const [k, v] of Object.entries(raw.visited)) {
      if (v) visited[String(k).slice(0, 40)] = true;
    }
  }
  const topics: Record<string, { answered: number; right: number }> = {};
  if (raw.topics && typeof raw.topics === 'object') {
    for (const [k, v] of Object.entries(raw.topics)) {
      if (v && typeof v === 'object') {
        topics[String(k).slice(0, 40)] = {
          answered: Math.max(0, Math.floor(Number(v.answered) || 0)),
          right: Math.max(0, Math.floor(Number(v.right) || 0)),
        };
      }
    }
  }
  return {
    xp: Math.max(0, Math.floor(Number(raw.xp) || 0)),
    streak: {
      count: Math.max(0, Math.floor(Number(raw.streak?.count) || 0)),
      lastDay: typeof raw.streak?.lastDay === 'string' ? raw.streak.lastDay.slice(0, 10) : null,
    },
    visited,
    topics,
    sessionsCompleted: Math.max(0, Math.floor(Number(raw.sessionsCompleted) || 0)),
  };
}

function rowToPublicUser(row: UserRow): PublicUser {
  let progress = DEFAULT_PROGRESS;
  let bookmarks: string[] = [];
  let savedPlots: SavedPlot[] = [];
  let notes: Record<string, string> = {};
  try {
    progress = sanitizeProgress(JSON.parse(row.progress_json));
  } catch {
    // ignore
  }
  try {
    const b = JSON.parse(row.bookmarks_json);
    if (Array.isArray(b)) bookmarks = b;
  } catch {
    // ignore
  }
  try {
    const sp = JSON.parse(row.saved_plots_json);
    if (Array.isArray(sp)) savedPlots = sp;
  } catch {
    // ignore
  }
  try {
    const n = JSON.parse(row.notes_json);
    if (n && typeof n === 'object') notes = n;
  } catch {
    // ignore
  }

  const displayEmail =
    row.email.endsWith('@phone.mathripay.local') || row.email.endsWith('@phone.mathripay.app')
      ? ''
      : row.email;

  return {
    id: row.id,
    name: row.name,
    email: displayEmail,
    phone: row.phone || undefined,
    role: row.role,
    signupIp: row.signup_ip || '',
    signupDevice: row.signup_device || '',
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
    emailVerified: Boolean(row.email_verified),
    progress,
    bookmarks,
    savedPlots,
    notes,
  };
}

export function normalizePhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-().]/g, '');
  if (!cleaned) return '';
  let normalized = cleaned;
  if (normalized.startsWith('00')) {
    normalized = `+${normalized.slice(2)}`;
  } else if (normalized.startsWith('0')) {
    normalized = `+62${normalized.slice(1)}`;
  } else if (normalized.startsWith('62') && !normalized.startsWith('+')) {
    normalized = `+${normalized}`;
  } else if (normalized.startsWith('8')) {
    normalized = `+62${normalized}`;
  }
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
    return '';
  }
  return normalized;
}

interface SignedSessionPayload {
  sid: string;
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
  exp: number;
}

function signSessionToken(payload: SignedSessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getOtpSigningKey()).update(`sess:${body}`).digest('base64url');
  return `msid.${body}.${sig}`;
}

function verifySessionToken(token: string): SignedSessionPayload | null {
  if (!token || !token.startsWith('msid.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', getOtpSigningKey()).update(`sess:${body}`).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SignedSessionPayload;
    if (!parsed || !parsed.uid || !parsed.exp || parsed.exp <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function createSession(userId: string): string {
  const db = getDb();
  const now = Date.now();
  const row = db.prepare(`SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?`).get(userId) as
    | { id: string; name: string; email: string; phone?: string; role: string; created_at: string }
    | undefined;
  const exp = now + SESSION_TTL_MS;
  const token = row
    ? signSessionToken({
        sid: crypto.randomBytes(12).toString('hex'),
        uid: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone || undefined,
        role: row.role,
        createdAt: row.created_at,
        exp,
      })
    : crypto.randomBytes(32).toString('hex');

  db.prepare(`DELETE FROM sessions WHERE expires_at <= ?`).run(new Date(now).toISOString());
  db.prepare(`INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).run(
    token,
    userId,
    new Date(now).toISOString(),
    new Date(exp).toISOString()
  );
  return token;
}

export interface AuthEventRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  provider: 'email' | 'google' | 'phone';
  eventType: 'signup' | 'login';
  ip: string;
  device: string;
  createdAt: string;
}

export function recordAuthEvent(input: {
  userId: string;
  name: string;
  email: string;
  role?: string;
  provider: 'email' | 'google' | 'phone';
  eventType: 'signup' | 'login';
  ip?: string;
  device?: string;
}): AuthEventRecord {
  const db = getDb();
  const id = `evt_${crypto.randomBytes(6).toString('hex')}`;
  const createdAt = new Date().toISOString();
  const name = input.name.trim().slice(0, 60) || 'Pengguna';
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const role = (input.role || 'Pelajar SMA').trim().slice(0, 40) || 'Pelajar SMA';
  const provider =
    input.provider === 'google' ? 'google' : input.provider === 'phone' ? 'phone' : 'email';
  const eventType = input.eventType === 'signup' ? 'signup' : 'login';
  const ip = (input.ip || '').slice(0, 64);
  const device = (input.device || '').slice(0, 80);

  db.prepare(`
    INSERT INTO auth_events (id, user_id, name, email, role, provider, event_type, ip, device, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, input.userId.slice(0, 128), name, email, role, provider, eventType, ip, device, createdAt);

  return { id, userId: input.userId, name, email, role, provider, eventType, ip, device, createdAt };
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  role?: string;
  signupIp?: string;
  signupDevice?: string;
  initialProgress?: Partial<UserProgressData>;
}): { ok: true; user: PublicUser; token: string } | { ok: false; error: string } {
  const name = input.name.trim().slice(0, 60);
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const password = input.password;
  const role = (input.role || 'Pelajar SMA').trim().slice(0, 40) || 'Pelajar SMA';

  if (name.length < 2) {
    return { ok: false, error: 'Nama lengkap minimal 2 karakter.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Format alamat email tidak valid.' };
  }
  if (email === 'ahmadrifai7508@gmail.com') {
    return { ok: false, error: 'Alamat email ini tidak tersedia untuk pendaftaran kata sandi.' };
  }
  const passwordError = getPasswordValidationError(password);
  if (passwordError) {
    return { ok: false, error: passwordError };
  }

  const db = getDb();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: string } | undefined;
  if (existing) {
    return { ok: false, error: 'Email tersebut sudah terdaftar. Silakan masuk.' };
  }

  const now = new Date().toISOString();
  const id = `u_${crypto.randomBytes(8).toString('hex')}`;
  const progress = sanitizeProgress(input.initialProgress);
  const signupIp = (input.signupIp || '').slice(0, 64);
  const signupDevice = (input.signupDevice || '').slice(0, 80);

  db.prepare(`
    INSERT INTO users (
      id, name, email, role, password_hash, signup_ip, signup_device,
      created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 0)
  `).run(id, name, email, role, hashPassword(password), signupIp, signupDevice, now, now, JSON.stringify(progress));

  recordAuthEvent({
    userId: id,
    name,
    email,
    role,
    provider: 'email',
    eventType: 'signup',
    ip: signupIp,
    device: signupDevice,
  });

  const createdRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as unknown as UserRow;
  const token = createSession(id);
  return { ok: true, user: rowToPublicUser(createdRow), token };
}

export function prepareSignupOtp(input: {
  name: string;
  email: string;
  password: string;
  role?: string;
}):
  | { ok: true; otpId: string; email: string; name: string; code: string; expiresInSec: number; otpToken: string }
  | { ok: false; code: 'INVALID_INPUT' | 'EMAIL_EXISTS' | 'COOLDOWN'; error: string } {
  const name = input.name.trim().slice(0, 60);
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const password = input.password;
  const role = (input.role || 'Pelajar SMA').trim().slice(0, 40) || 'Pelajar SMA';

  if (name.length < 2) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Nama lengkap minimal 2 karakter.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Format alamat email tidak valid.' };
  }
  if (email === OWNER_EMAIL) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Email pengelola menggunakan tombol Lanjutkan dengan Google.',
    };
  }
  const passwordError = getPasswordValidationError(password);
  if (passwordError) {
    return { ok: false, code: 'INVALID_INPUT', error: passwordError };
  }

  const db = getDb();
  const existingUser = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: string } | undefined;
  if (existingUser) {
    return {
      ok: false,
      code: 'EMAIL_EXISTS',
      error: 'Email tersebut sudah terdaftar. Silakan langsung masuk.',
    };
  }

  const latestOtp = db
    .prepare(`SELECT created_at FROM email_otps WHERE email = ? AND purpose = 'signup' ORDER BY created_at DESC LIMIT 1`)
    .get(email) as { created_at: string } | undefined;
  if (latestOtp) {
    const elapsed = Date.now() - new Date(latestOtp.created_at).getTime();
    if (elapsed >= 0 && elapsed < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
      return {
        ok: false,
        code: 'COOLDOWN',
        error: `Tunggu ${waitSec} detik sebelum mengirim ulang kode OTP.`,
      };
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const otpId = `otp_${crypto.randomBytes(8).toString('hex')}`;
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const expiresIso = new Date(now + OTP_TTL_MS).toISOString();
  const passwordHash = hashPassword(password);
  const encPw = encryptPendingPassword(password);
  const otpHash = hashOtp(code);

  rememberPendingPassword(otpId, password, now + OTP_TTL_MS);

  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'signup'`).run(email);
  db.prepare(`
    INSERT INTO email_otps (id, email, purpose, name, role, password_hash, otp_hash, attempts, expires_at, created_at)
    VALUES (?, ?, 'signup', ?, ?, ?, ?, 0, ?, ?)
  `).run(otpId, email, name, role, passwordHash, otpHash, expiresIso, nowIso);

  const otpToken = signOtpEnvelope({
    purpose: 'signup',
    target: email,
    name,
    role,
    passwordHash,
    encPw,
    otpHash,
    exp: now + OTP_TTL_MS,
  });

  return {
    ok: true,
    otpId,
    email,
    name,
    code,
    expiresInSec: Math.round(OTP_TTL_MS / 1000),
    otpToken,
  };
}

export function cancelPendingOtp(otpId: string): void {
  if (!otpId) return;
  const db = getDb();
  db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpId);
}

export async function verifySignupOtpAndCreateUser(input: {
  email: string;
  code: string;
  otpToken?: string;
  signupIp?: string;
  signupDevice?: string;
  initialProgress?: Partial<UserProgressData>;
}): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const code = input.code.replace(/\s+/g, '').trim();

  if (!email || !/^\d{6}$/.test(code)) {
    return { ok: false, error: 'Masukkan 6 digit kode OTP yang dikirim ke email Anda.' };
  }

  const db = getDb();
  const otpRow = db
    .prepare(`SELECT * FROM email_otps WHERE email = ? AND purpose = 'signup' ORDER BY created_at DESC LIMIT 1`)
    .get(email) as
    | {
        id: string;
        email: string;
        name: string;
        role: string;
        password_hash: string;
        otp_hash: string;
        attempts: number;
        expires_at: string;
      }
    | undefined;

  const env = verifyOtpEnvelope(input.otpToken);
  let resolvedName = '';
  let resolvedRole = 'Pelajar SMA';
  let resolvedPasswordHash = '';

  if (otpRow) {
    if (new Date(otpRow.expires_at).getTime() <= Date.now()) {
      db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang kode baru.' };
    }
    if (otpRow.attempts >= OTP_MAX_ATTEMPTS) {
      db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Terlalu banyak percobaan salah. Silakan minta kode OTP baru.' };
    }
    if (!verifyOtpHash(code, otpRow.otp_hash)) {
      db.prepare(`UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Kode OTP tidak sesuai. Periksa kembali email Anda.' };
    }
    resolvedName = otpRow.name;
    resolvedRole = otpRow.role;
    resolvedPasswordHash = otpRow.password_hash;
  } else {
    if (!env || env.purpose !== 'signup' || env.target !== email) {
      return { ok: false, error: 'Belum ada permintaan kode OTP. Silakan kirim kode OTP terlebih dahulu.' };
    }
    if (env.exp <= Date.now()) {
      return { ok: false, error: 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang kode baru.' };
    }
    if (!verifyOtpHash(code, env.otpHash)) {
      return { ok: false, error: 'Kode OTP tidak sesuai. Periksa kembali email Anda.' };
    }
    resolvedName = env.name;
    resolvedRole = env.role;
    resolvedPasswordHash = env.passwordHash;
  }

  const plainPassword = takePendingPassword(otpRow?.id, env?.encPw);
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: string } | undefined;
  if (existing) {
    if (otpRow) db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Email tersebut sudah terdaftar. Silakan langsung masuk.' };
  }

  let id = `u_${crypto.randomBytes(8).toString('hex')}`;
  if (plainPassword) {
    const fbRes = await firebaseSignUpAccount(email, plainPassword, resolvedName, resolvedRole);
    if (!fbRes.ok && fbRes.code === 'EMAIL_EXISTS') {
      if (otpRow) db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Email tersebut sudah terdaftar. Silakan langsung masuk.' };
    }
    if (fbRes.ok) {
      id = fbRes.uid;
    }
  }

  const now = new Date().toISOString();
  const progress = sanitizeProgress(input.initialProgress);
  const signupIp = (input.signupIp || '').slice(0, 64);
  const signupDevice = (input.signupDevice || '').slice(0, 80);

  db.prepare(`
    INSERT INTO users (
      id, name, email, role, password_hash, signup_ip, signup_device,
      created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 1)
  `).run(
    id,
    resolvedName,
    email,
    resolvedRole,
    resolvedPasswordHash,
    signupIp,
    signupDevice,
    now,
    now,
    JSON.stringify(progress)
  );

  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'signup'`).run(email);

  recordAuthEvent({
    userId: id,
    name: resolvedName,
    email,
    role: resolvedRole,
    provider: 'email',
    eventType: 'signup',
    ip: signupIp,
    device: signupDevice,
  });

  const createdRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as unknown as UserRow;
  const token = createSession(id);
  return { ok: true, user: rowToPublicUser(createdRow), token };
}

export async function prepareFirebaseEmailVerification(input: {
  name: string;
  email: string;
  password: string;
  role?: string;
}): Promise<
  | { ok: true; email: string; name: string; expiresInSec: number; verificationToken: string }
  | { ok: false; code: 'INVALID_INPUT' | 'EMAIL_EXISTS' | 'COOLDOWN' | 'UNAVAILABLE'; error: string }
> {
  const name = input.name.trim().slice(0, 60);
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const password = input.password;
  const role = (input.role || 'Pelajar SMA').trim().slice(0, 40) || 'Pelajar SMA';

  if (name.length < 2) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Nama lengkap minimal 2 karakter.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Format alamat email tidak valid.' };
  }
  if (email === OWNER_EMAIL) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Email pengelola menggunakan tombol Lanjutkan dengan Google.',
    };
  }
  const passwordError = getPasswordValidationError(password);
  if (passwordError) {
    return { ok: false, code: 'INVALID_INPUT', error: passwordError };
  }

  const db = getDb();
  const existingUser = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email) as { id: string } | undefined;
  if (existingUser) {
    return {
      ok: false,
      code: 'EMAIL_EXISTS',
      error: 'Email tersebut sudah terdaftar. Silakan langsung masuk.',
    };
  }

  const latestOtp = db
    .prepare(`SELECT created_at FROM email_otps WHERE email = ? AND purpose = 'signup_link' ORDER BY created_at DESC LIMIT 1`)
    .get(email) as { created_at: string } | undefined;
  if (latestOtp) {
    const elapsed = Date.now() - new Date(latestOtp.created_at).getTime();
    if (elapsed >= 0 && elapsed < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
      return {
        ok: false,
        code: 'COOLDOWN',
        error: `Tunggu ${waitSec} detik sebelum mengirim ulang email verifikasi.`,
      };
    }
  }

  const apiKey = getFirebaseApiKey();
  if (!apiKey) {
    return {
      ok: false,
      code: 'UNAVAILABLE',
      error: 'Layanan verifikasi email belum siap di server.',
    };
  }

  let idToken = '';
  const signUp = await firebaseSignUpAccount(email, password, name, role, true);
  if (signUp.ok) {
    idToken = signUp.idToken;
  } else if (signUp.code === 'EMAIL_EXISTS') {
    const signIn = await firebaseSignInAccount(email, password);
    if (signIn.ok && !signIn.emailVerified) {
      idToken = signIn.idToken;
      await firebaseUpdateDisplayMeta(apiKey, idToken, name, role, true);
    } else {
      return {
        ok: false,
        code: 'EMAIL_EXISTS',
        error: 'Email tersebut sudah terdaftar. Silakan langsung masuk.',
      };
    }
  } else {
    return {
      ok: false,
      code: 'UNAVAILABLE',
      error: 'Gagal terhubung ke layanan verifikasi email.',
    };
  }

  const oobResp = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'VERIFY_EMAIL', idToken }),
    }
  ).catch(() => null);
  if (!oobResp || !oobResp.ok) {
    const errData = oobResp ? ((await oobResp.json().catch(() => ({}))) as { error?: { message?: string } }) : {};
    if (errData.error?.message?.includes('TOO_MANY_ATTEMPTS')) {
      return {
        ok: false,
        code: 'COOLDOWN',
        error: 'Terlalu sering mengirim email verifikasi. Tunggu sebentar lalu coba lagi.',
      };
    }
    return {
      ok: false,
      code: 'UNAVAILABLE',
      error: 'Gagal mengirim email verifikasi. Coba lagi sebentar.',
    };
  }

  const now = Date.now();
  const ttlMs = 30 * 60 * 1000;
  const linkId = `lnk_${crypto.randomBytes(8).toString('hex')}`;
  const passwordHash = hashPassword(password);
  const encPw = encryptPendingPassword(password);

  rememberPendingPassword(linkId, password, now + ttlMs);

  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'signup_link'`).run(email);
  db.prepare(`
    INSERT INTO email_otps (id, email, purpose, name, role, password_hash, otp_hash, attempts, expires_at, created_at)
    VALUES (?, ?, 'signup_link', ?, ?, ?, 'firebase_link', 0, ?, ?)
  `).run(linkId, email, name, role, passwordHash, new Date(now + ttlMs).toISOString(), new Date(now).toISOString());

  const verificationToken = signOtpEnvelope({
    purpose: 'signup',
    target: email,
    name,
    role,
    passwordHash,
    encPw,
    otpHash: 'firebase_link',
    exp: now + ttlMs,
  });

  return {
    ok: true,
    email,
    name,
    expiresInSec: Math.round(ttlMs / 1000),
    verificationToken,
  };
}

export async function confirmFirebaseEmailVerification(input: {
  email: string;
  verificationToken?: string;
  signupIp?: string;
  signupDevice?: string;
  initialProgress?: Partial<UserProgressData>;
}): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; code?: string; error: string }> {
  const email = input.email.trim().toLowerCase().slice(0, 120);
  if (!email) {
    return { ok: false, error: 'Alamat email tidak valid.' };
  }

  const db = getDb();
  const linkRow = db
    .prepare(`SELECT * FROM email_otps WHERE email = ? AND purpose = 'signup_link' ORDER BY created_at DESC LIMIT 1`)
    .get(email) as
    | {
        id: string;
        name: string;
        role: string;
        password_hash: string;
        expires_at: string;
      }
    | undefined;

  const env = verifyOtpEnvelope(input.verificationToken);
  const plainPassword = peekPendingPassword(linkRow?.id, env?.encPw);
  const resolvedName = linkRow?.name || env?.name || email.split('@')[0] || 'Pengguna';
  const resolvedRole = linkRow?.role || env?.role || 'Pelajar SMA';
  const resolvedPasswordHash = linkRow?.password_hash || env?.passwordHash || '';

  if (!plainPassword || (!linkRow && (!env || env.purpose !== 'signup' || env.target !== email))) {
    return {
      ok: false,
      error: 'Sesi verifikasi sudah kedaluwarsa. Silakan kirim ulang email verifikasi.',
    };
  }
  if (env && env.exp <= Date.now()) {
    return {
      ok: false,
      error: 'Sesi verifikasi sudah kedaluwarsa. Silakan kirim ulang email verifikasi.',
    };
  }

  const signIn = await firebaseSignInAccount(email, plainPassword);
  if (!signIn.ok) {
    return {
      ok: false,
      error: 'Gagal memeriksa status verifikasi email Anda. Coba lagi sebentar.',
    };
  }
  if (!signIn.emailVerified) {
    return {
      ok: false,
      code: 'NOT_VERIFIED_YET',
      error: 'Email Anda belum terverifikasi. Buka email verifikasi di kotak masuk atau folder Spam Gmail Anda, klik tautannya, lalu ketuk tombol ini lagi.',
    };
  }

  if (linkRow?.id) {
    pendingPlainPasswords.delete(linkRow.id);
  }
  const now = new Date().toISOString();
  const progress = sanitizeProgress(input.initialProgress);
  const signupIp = (input.signupIp || '').slice(0, 64);
  const signupDevice = (input.signupDevice || '').slice(0, 80);

  db.prepare(`
    INSERT INTO users (
      id, name, email, role, password_hash, signup_ip, signup_device,
      created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 1)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      role = excluded.role,
      password_hash = excluded.password_hash,
      last_login_at = excluded.last_login_at,
      email_verified = 1
  `).run(
    signIn.uid,
    resolvedName,
    email,
    resolvedRole,
    resolvedPasswordHash || hashPassword(plainPassword),
    signupIp,
    signupDevice,
    now,
    now,
    JSON.stringify(progress)
  );

  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'signup_link'`).run(email);

  recordAuthEvent({
    userId: signIn.uid,
    name: resolvedName,
    email,
    role: resolvedRole,
    provider: 'email',
    eventType: 'signup',
    ip: signupIp,
    device: signupDevice,
  });

  const createdRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(signIn.uid) as unknown as UserRow;
  const token = createSession(signIn.uid);
  return { ok: true, user: rowToPublicUser(createdRow), token };
}

export function prepareEmailVerifyOtp(userId: string):
  | { ok: true; otpId: string; email: string; name: string; code: string; expiresInSec: number }
  | { ok: false; error: string } {
  const db = getDb();
  const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  if (!user) return { ok: false, error: 'Akun tidak ditemukan.' };
  if (user.email_verified) return { ok: false, error: 'Email akun Anda sudah terverifikasi.' };

  const latestOtp = db
    .prepare(`SELECT created_at FROM email_otps WHERE email = ? AND purpose = 'verify_email' ORDER BY created_at DESC LIMIT 1`)
    .get(user.email) as { created_at: string } | undefined;
  if (latestOtp) {
    const elapsed = Date.now() - new Date(latestOtp.created_at).getTime();
    if (elapsed >= 0 && elapsed < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
      return { ok: false, error: `Tunggu ${waitSec} detik sebelum mengirim ulang kode OTP.` };
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const otpId = `otp_${crypto.randomBytes(8).toString('hex')}`;
  const now = Date.now();
  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'verify_email'`).run(user.email);
  db.prepare(`
    INSERT INTO email_otps (id, email, purpose, name, role, password_hash, otp_hash, attempts, expires_at, created_at)
    VALUES (?, ?, 'verify_email', ?, ?, '', ?, 0, ?, ?)
  `).run(otpId, user.email, user.name, user.role, hashOtp(code), new Date(now + OTP_TTL_MS).toISOString(), new Date(now).toISOString());

  return {
    ok: true,
    otpId,
    email: user.email,
    name: user.name,
    code,
    expiresInSec: Math.round(OTP_TTL_MS / 1000),
  };
}

export function verifyEmailOtpForUser(
  userId: string,
  codeInput: string
): { ok: true; user: PublicUser } | { ok: false; error: string } {
  const code = codeInput.replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(code)) {
    return { ok: false, error: 'Masukkan 6 digit kode OTP yang valid.' };
  }
  const db = getDb();
  const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  if (!user) return { ok: false, error: 'Akun tidak ditemukan.' };

  const otpRow = db
    .prepare(`SELECT * FROM email_otps WHERE email = ? AND purpose = 'verify_email' ORDER BY created_at DESC LIMIT 1`)
    .get(user.email) as { id: string; otp_hash: string; attempts: number; expires_at: string } | undefined;

  if (!otpRow) return { ok: false, error: 'Belum ada kode OTP aktif. Minta kode baru.' };
  if (new Date(otpRow.expires_at).getTime() <= Date.now()) {
    db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Kode OTP sudah kedaluwarsa. Silakan kirim ulang.' };
  }
  if (otpRow.attempts >= OTP_MAX_ATTEMPTS) {
    db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Terlalu banyak percobaan salah. Silakan kirim ulang kode baru.' };
  }
  if (!verifyOtpHash(code, otpRow.otp_hash)) {
    db.prepare(`UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Kode OTP tidak sesuai.' };
  }

  db.prepare(`UPDATE users SET email_verified = 1 WHERE id = ?`).run(userId);
  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'verify_email'`).run(user.email);
  const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow;
  return { ok: true, user: rowToPublicUser(updated) };
}

export async function authenticateUser(
  emailInput: string,
  password: string,
  meta?: { ip?: string; device?: string }
): Promise<
  | { ok: true; user: PublicUser; token: string }
  | {
      ok: false;
      code: 'INVALID_INPUT' | 'USE_GOOGLE' | 'EMAIL_NOT_REGISTERED' | 'NOT_VERIFIED' | 'WRONG_PASSWORD';
      error: string;
    }
> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !password) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Email dan kata sandi wajib diisi.' };
  }
  if (email === OWNER_EMAIL) {
    return {
      ok: false,
      code: 'USE_GOOGLE',
      error: 'Akun ini masuk menggunakan tombol Lanjutkan dengan Google.',
    };
  }

  const db = getDb();
  let row = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as unknown as UserRow | undefined;

  if (row && row.password_hash) {
    if (!row.email_verified) {
      return {
        ok: false,
        code: 'NOT_VERIFIED',
        error: 'Akun Anda belum terverifikasi. Silakan daftar ulang atau selesaikan verifikasi kode OTP.',
      };
    }
    if (!verifyPassword(password, row.password_hash)) {
      return {
        ok: false,
        code: 'WRONG_PASSWORD',
        error: 'Kata sandi salah. Silakan periksa kembali.',
      };
    }
  } else {
    const fbRes = await firebaseSignInAccount(email, password);
    if (!fbRes.ok) {
      if (fbRes.code === 'WRONG_PASSWORD') {
        return {
          ok: false,
          code: 'WRONG_PASSWORD',
          error: 'Kata sandi salah. Silakan periksa kembali.',
        };
      }
      return {
        ok: false,
        code: 'EMAIL_NOT_REGISTERED',
        error: 'Email tersebut belum terdaftar. Silakan daftar terlebih dahulu.',
      };
    }
    if (fbRes.pending && !fbRes.emailVerified) {
      return {
        ok: false,
        code: 'NOT_VERIFIED',
        error: 'Email Anda belum diverifikasi. Silakan buka kotak masuk atau folder Spam Gmail Anda dan klik tautan verifikasi terlebih dahulu.',
      };
    }
    const nowIso = new Date().toISOString();
    const nextHash = hashPassword(password);
    if (row) {
      db.prepare(`UPDATE users SET password_hash = ?, last_login_at = ?, email_verified = 1 WHERE id = ?`).run(
        nextHash,
        nowIso,
        row.id
      );
      row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(row.id) as unknown as UserRow;
    } else {
      db.prepare(`
        INSERT INTO users (
          id, name, email, role, password_hash, signup_ip, signup_device,
          created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 1)
        ON CONFLICT(id) DO UPDATE SET
          password_hash = excluded.password_hash,
          last_login_at = excluded.last_login_at,
          email_verified = 1
      `).run(
        fbRes.uid,
        fbRes.name,
        email,
        fbRes.role,
        nextHash,
        (meta?.ip || '').slice(0, 64),
        (meta?.device || '').slice(0, 80),
        nowIso,
        nowIso,
        JSON.stringify(DEFAULT_PROGRESS)
      );
      row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(fbRes.uid) as unknown as UserRow;
    }
  }

  const now = new Date().toISOString();
  db.prepare(`UPDATE users SET last_login_at = ? WHERE id = ?`).run(now, row.id);
  row.last_login_at = now;

  recordAuthEvent({
    userId: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    provider: 'email',
    eventType: 'login',
    ip: meta?.ip || row.signup_ip || '',
    device: meta?.device || row.signup_device || '',
  });

  const token = createSession(row.id);
  return { ok: true, user: rowToPublicUser(row), token };
}

export async function authenticateByIdentifier(
  identifierInput: string,
  password: string,
  meta?: { ip?: string; device?: string }
): Promise<
  | { ok: true; user: PublicUser; token: string }
  | {
      ok: false;
      code:
        | 'INVALID_INPUT'
        | 'USE_GOOGLE'
        | 'EMAIL_NOT_REGISTERED'
        | 'PHONE_NOT_REGISTERED'
        | 'NOT_VERIFIED'
        | 'WRONG_PASSWORD';
      error: string;
    }
> {
  const raw = identifierInput.trim();
  if (!raw || !password) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Email atau nomor telepon dan kata sandi wajib diisi.' };
  }
  if (raw.includes('@')) {
    return await authenticateUser(raw, password, meta);
  }
  const normalized = normalizePhone(raw);
  if (!normalized) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      error: 'Masukkan alamat email yang valid atau nomor telepon (08... / +628...).',
    };
  }
  return await authenticatePhoneUser(normalized, password, meta);
}

export function prepareEmailLoginOtp(emailInput: string):
  | { ok: true; otpId: string; email: string; name: string; code: string; expiresInSec: number }
  | { ok: false; code: 'INVALID_INPUT' | 'USE_GOOGLE' | 'EMAIL_NOT_REGISTERED' | 'COOLDOWN'; error: string } {
  const email = emailInput.trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Format alamat email tidak valid.' };
  }
  if (email === OWNER_EMAIL) {
    return {
      ok: false,
      code: 'USE_GOOGLE',
      error: 'Akun ini masuk menggunakan tombol Lanjutkan dengan Google.',
    };
  }

  const db = getDb();
  const user = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as unknown as UserRow | undefined;
  if (!user) {
    return {
      ok: false,
      code: 'EMAIL_NOT_REGISTERED',
      error: 'Email tersebut belum terdaftar. Silakan daftar (Sign Up) terlebih dahulu.',
    };
  }

  const latestOtp = db
    .prepare(`SELECT created_at FROM email_otps WHERE email = ? AND purpose = 'login_email' ORDER BY created_at DESC LIMIT 1`)
    .get(email) as { created_at: string } | undefined;
  if (latestOtp) {
    const elapsed = Date.now() - new Date(latestOtp.created_at).getTime();
    if (elapsed >= 0 && elapsed < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
      return {
        ok: false,
        code: 'COOLDOWN',
        error: `Tunggu ${waitSec} detik sebelum mengirim ulang kode OTP.`,
      };
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const otpId = `otp_${crypto.randomBytes(8).toString('hex')}`;
  const now = Date.now();
  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'login_email'`).run(email);
  db.prepare(`
    INSERT INTO email_otps (id, email, purpose, name, role, password_hash, otp_hash, attempts, expires_at, created_at)
    VALUES (?, ?, 'login_email', ?, ?, '', ?, 0, ?, ?)
  `).run(otpId, email, user.name, user.role, hashOtp(code), new Date(now + OTP_TTL_MS).toISOString(), new Date(now).toISOString());

  return {
    ok: true,
    otpId,
    email,
    name: user.name,
    code,
    expiresInSec: Math.round(OTP_TTL_MS / 1000),
  };
}

export function verifyEmailLoginOtp(input: {
  email: string;
  code: string;
  ip?: string;
  device?: string;
}): { ok: true; user: PublicUser; token: string } | { ok: false; error: string } {
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const code = input.code.replace(/\s+/g, '').trim();
  if (!email || !/^\d{6}$/.test(code)) {
    return { ok: false, error: 'Masukkan 6 digit kode OTP yang dikirim ke email Anda.' };
  }

  const db = getDb();
  const otpRow = db
    .prepare(`SELECT * FROM email_otps WHERE email = ? AND purpose = 'login_email' ORDER BY created_at DESC LIMIT 1`)
    .get(email) as { id: string; otp_hash: string; attempts: number; expires_at: string } | undefined;

  if (!otpRow) {
    return { ok: false, error: 'Belum ada permintaan kode OTP login. Minta kode baru terlebih dahulu.' };
  }
  if (new Date(otpRow.expires_at).getTime() <= Date.now()) {
    db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Kode OTP sudah kedaluwarsa. Silakan minta kode baru.' };
  }
  if (otpRow.attempts >= OTP_MAX_ATTEMPTS) {
    db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Terlalu banyak percobaan salah. Silakan minta kode baru.' };
  }
  if (!verifyOtpHash(code, otpRow.otp_hash)) {
    db.prepare(`UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Kode OTP tidak sesuai. Periksa kembali email Anda.' };
  }

  const row = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as unknown as UserRow | undefined;
  if (!row) {
    db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Akun tidak ditemukan.' };
  }

  const now = new Date().toISOString();
  db.prepare(`UPDATE users SET last_login_at = ?, email_verified = 1 WHERE id = ?`).run(now, row.id);
  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = 'login_email'`).run(email);
  row.last_login_at = now;
  row.email_verified = 1;

  recordAuthEvent({
    userId: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    provider: 'email',
    eventType: 'login',
    ip: input.ip || row.signup_ip || '',
    device: input.device || row.signup_device || '',
  });

  const token = createSession(row.id);
  return { ok: true, user: rowToPublicUser(row), token };
}

export function signupWithPhonePassword(input: {
  name: string;
  phone: string;
  password: string;
  role?: string;
  signupIp?: string;
  signupDevice?: string;
  initialProgress?: Partial<UserProgressData>;
}):
  | { ok: true; user: PublicUser; token: string }
  | { ok: false; code: 'INVALID_INPUT' | 'PHONE_EXISTS'; error: string } {
  const name = input.name.trim().slice(0, 60);
  const phone = normalizePhone(input.phone);
  const password = input.password;
  const role = (input.role || 'Pelajar SMA').trim().slice(0, 40) || 'Pelajar SMA';

  if (name.length < 2) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Nama lengkap minimal 2 karakter.' };
  }
  if (!phone) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Format nomor HP tidak valid. Gunakan 08... atau +628...' };
  }
  const passwordError = getPasswordValidationError(password);
  if (passwordError) {
    return { ok: false, code: 'INVALID_INPUT', error: passwordError };
  }

  const db = getDb();
  const existing = db.prepare(`SELECT id FROM users WHERE phone = ?`).get(phone) as { id: string } | undefined;
  if (existing) {
    return {
      ok: false,
      code: 'PHONE_EXISTS',
      error: 'Nomor HP tersebut sudah terdaftar. Silakan langsung masuk.',
    };
  }

  const now = new Date().toISOString();
  const id = `u_${crypto.randomBytes(8).toString('hex')}`;
  const digits = phone.replace(/\D/g, '');
  const internalEmail = `tel.${digits}@phone.mathripay.local`;
  const progress = sanitizeProgress(input.initialProgress);
  const signupIp = (input.signupIp || '').slice(0, 64);
  const signupDevice = (input.signupDevice || '').slice(0, 80);

  db.prepare(`
    INSERT INTO users (
      id, name, email, phone, role, password_hash, signup_ip, signup_device,
      created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 0)
  `).run(
    id,
    name,
    internalEmail,
    phone,
    role,
    hashPassword(password),
    signupIp,
    signupDevice,
    now,
    now,
    JSON.stringify(progress)
  );

  recordAuthEvent({
    userId: id,
    name,
    email: phone,
    role,
    provider: 'phone',
    eventType: 'signup',
    ip: signupIp,
    device: signupDevice,
  });

  const createdRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as unknown as UserRow;
  const token = createSession(id);
  return { ok: true, user: rowToPublicUser(createdRow), token };
}

export async function authenticatePhoneUser(
  phoneInput: string,
  password: string,
  meta?: { ip?: string; device?: string }
): Promise<
  | { ok: true; user: PublicUser; token: string }
  | {
      ok: false;
      code: 'INVALID_INPUT' | 'PHONE_NOT_REGISTERED' | 'NOT_VERIFIED' | 'WRONG_PASSWORD';
      error: string;
    }
> {
  const phone = normalizePhone(phoneInput);
  if (!phone || !password) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Nomor telepon (08.../ +62...) dan kata sandi wajib diisi.' };
  }

  const db = getDb();
  let row = db.prepare(`SELECT * FROM users WHERE phone = ?`).get(phone) as unknown as UserRow | undefined;

  if (row && row.password_hash) {
    if (!row.email_verified) {
      return {
        ok: false,
        code: 'NOT_VERIFIED',
        error: 'Akun nomor telepon ini belum terverifikasi. Silakan selesaikan verifikasi OTP saat mendaftar.',
      };
    }
    if (!verifyPassword(password, row.password_hash)) {
      return {
        ok: false,
        code: 'WRONG_PASSWORD',
        error: 'Kata sandi salah. Silakan periksa kembali.',
      };
    }
  } else {
    const fbEmail = phoneToFirebaseEmail(phone);
    const fbRes = await firebaseSignInAccount(fbEmail, password);
    if (!fbRes.ok) {
      if (fbRes.code === 'WRONG_PASSWORD') {
        return {
          ok: false,
          code: 'WRONG_PASSWORD',
          error: 'Kata sandi salah. Silakan periksa kembali.',
        };
      }
      return {
        ok: false,
        code: 'PHONE_NOT_REGISTERED',
        error: 'Nomor telepon tersebut belum terdaftar. Silakan daftar terlebih dahulu.',
      };
    }
    const nowIso = new Date().toISOString();
    const nextHash = hashPassword(password);
    if (row) {
      db.prepare(`UPDATE users SET password_hash = ?, last_login_at = ?, email_verified = 1 WHERE id = ?`).run(
        nextHash,
        nowIso,
        row.id
      );
      row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(row.id) as unknown as UserRow;
    } else {
      db.prepare(`
        INSERT INTO users (
          id, name, email, phone, role, password_hash, signup_ip, signup_device,
          created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 1)
        ON CONFLICT(id) DO UPDATE SET
          password_hash = excluded.password_hash,
          last_login_at = excluded.last_login_at,
          email_verified = 1
      `).run(
        fbRes.uid,
        fbRes.name,
        fbEmail,
        phone,
        fbRes.role,
        nextHash,
        (meta?.ip || '').slice(0, 64),
        (meta?.device || '').slice(0, 80),
        nowIso,
        nowIso,
        JSON.stringify(DEFAULT_PROGRESS)
      );
      row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(fbRes.uid) as unknown as UserRow;
    }
  }

  const now = new Date().toISOString();
  db.prepare(`UPDATE users SET last_login_at = ? WHERE id = ?`).run(now, row.id);
  row.last_login_at = now;

  recordAuthEvent({
    userId: row.id,
    name: row.name,
    email: phone,
    role: row.role,
    provider: 'phone',
    eventType: 'login',
    ip: meta?.ip || row.signup_ip || '',
    device: meta?.device || row.signup_device || '',
  });

  const token = createSession(row.id);
  return { ok: true, user: rowToPublicUser(row), token };
}

export function preparePhoneOtp(input: {
  mode: 'signup';
  phone: string;
  name: string;
  password: string;
  role?: string;
}):
  | { ok: true; otpId: string; phone: string; name: string; code: string; expiresInSec: number; otpToken: string }
  | { ok: false; code: 'INVALID_INPUT' | 'PHONE_EXISTS' | 'COOLDOWN'; error: string } {
  const phone = normalizePhone(input.phone);
  if (!phone) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Format nomor telepon tidak valid. Contoh: 081234567890.' };
  }

  const cleanName = (input.name || '').trim().slice(0, 60);
  if (cleanName.length < 2) {
    return { ok: false, code: 'INVALID_INPUT', error: 'Nama lengkap minimal 2 karakter.' };
  }

  const password = input.password || '';
  const passwordError = getPasswordValidationError(password);
  if (passwordError) {
    return { ok: false, code: 'INVALID_INPUT', error: passwordError };
  }

  const db = getDb();
  const existing = db.prepare(`SELECT * FROM users WHERE phone = ?`).get(phone) as unknown as UserRow | undefined;
  if (existing) {
    return {
      ok: false,
      code: 'PHONE_EXISTS',
      error: 'Nomor telepon tersebut sudah terdaftar. Silakan langsung masuk.',
    };
  }

  const targetKey = `tel:${phone}`;
  const purpose = 'phone_signup';

  const latestOtp = db
    .prepare(`SELECT created_at FROM email_otps WHERE email = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1`)
    .get(targetKey, purpose) as { created_at: string } | undefined;
  if (latestOtp) {
    const elapsed = Date.now() - new Date(latestOtp.created_at).getTime();
    if (elapsed >= 0 && elapsed < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
      return {
        ok: false,
        code: 'COOLDOWN',
        error: `Tunggu ${waitSec} detik sebelum mengirim ulang kode verifikasi.`,
      };
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const otpId = `otp_${crypto.randomBytes(8).toString('hex')}`;
  const now = Date.now();
  const role = (input.role || 'Pelajar SMA').trim().slice(0, 40) || 'Pelajar SMA';
  const passwordHash = hashPassword(password);
  const encPw = encryptPendingPassword(password);
  const otpHash = hashOtp(code);

  rememberPendingPassword(otpId, password, now + OTP_TTL_MS);

  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = ?`).run(targetKey, purpose);
  db.prepare(`
    INSERT INTO email_otps (id, email, purpose, name, role, password_hash, otp_hash, attempts, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).run(
    otpId,
    targetKey,
    purpose,
    cleanName,
    role,
    passwordHash,
    otpHash,
    new Date(now + OTP_TTL_MS).toISOString(),
    new Date(now).toISOString()
  );

  const otpToken = signOtpEnvelope({
    purpose: 'phone_signup',
    target: phone,
    name: cleanName,
    role,
    passwordHash,
    encPw,
    otpHash,
    exp: now + OTP_TTL_MS,
  });

  return {
    ok: true,
    otpId,
    phone,
    name: cleanName,
    code,
    expiresInSec: Math.round(OTP_TTL_MS / 1000),
    otpToken,
  };
}

export async function verifyPhoneOtp(input: {
  mode: 'signup';
  phone: string;
  code: string;
  otpToken?: string;
  ip?: string;
  device?: string;
  initialProgress?: Partial<UserProgressData>;
}): Promise<{ ok: true; user: PublicUser; token: string } | { ok: false; error: string }> {
  const phone = normalizePhone(input.phone);
  const code = input.code.replace(/\s+/g, '').trim();
  if (!phone || !/^\d{6}$/.test(code)) {
    return { ok: false, error: 'Masukkan nomor telepon yang valid dan 6 digit kode verifikasi.' };
  }

  const targetKey = `tel:${phone}`;
  const purpose = 'phone_signup';
  const db = getDb();

  const otpRow = db
    .prepare(`SELECT * FROM email_otps WHERE email = ? AND purpose = ? ORDER BY created_at DESC LIMIT 1`)
    .get(targetKey, purpose) as
    | {
        id: string;
        name: string;
        role: string;
        password_hash: string;
        otp_hash: string;
        attempts: number;
        expires_at: string;
      }
    | undefined;

  const env = verifyOtpEnvelope(input.otpToken);
  let resolvedName = '';
  let resolvedRole = 'Pelajar SMA';
  let resolvedPasswordHash = '';

  if (otpRow) {
    if (new Date(otpRow.expires_at).getTime() <= Date.now()) {
      db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Kode verifikasi sudah kedaluwarsa. Silakan kirim ulang.' };
    }
    if (otpRow.attempts >= OTP_MAX_ATTEMPTS) {
      db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Terlalu banyak percobaan salah. Silakan minta kode verifikasi baru.' };
    }
    if (!verifyOtpHash(code, otpRow.otp_hash)) {
      db.prepare(`UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Kode verifikasi tidak sesuai.' };
    }
    resolvedName = otpRow.name;
    resolvedRole = otpRow.role;
    resolvedPasswordHash = otpRow.password_hash;
  } else {
    if (!env || env.purpose !== 'phone_signup' || env.target !== phone) {
      return { ok: false, error: 'Belum ada permintaan kode verifikasi untuk nomor ini.' };
    }
    if (env.exp <= Date.now()) {
      return { ok: false, error: 'Kode verifikasi sudah kedaluwarsa. Silakan kirim ulang.' };
    }
    if (!verifyOtpHash(code, env.otpHash)) {
      return { ok: false, error: 'Kode verifikasi tidak sesuai.' };
    }
    resolvedName = env.name;
    resolvedRole = env.role;
    resolvedPasswordHash = env.passwordHash;
  }

  const plainPassword = takePendingPassword(otpRow?.id, env?.encPw);
  const existing = db.prepare(`SELECT * FROM users WHERE phone = ?`).get(phone) as unknown as UserRow | undefined;
  if (existing) {
    if (otpRow) db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
    return { ok: false, error: 'Nomor telepon tersebut sudah terdaftar. Silakan masuk.' };
  }

  let id = `u_${crypto.randomBytes(8).toString('hex')}`;
  const fbEmail = phoneToFirebaseEmail(phone);
  if (plainPassword) {
    const fbRes = await firebaseSignUpAccount(fbEmail, plainPassword, resolvedName, resolvedRole);
    if (!fbRes.ok && fbRes.code === 'EMAIL_EXISTS') {
      if (otpRow) db.prepare(`DELETE FROM email_otps WHERE id = ?`).run(otpRow.id);
      return { ok: false, error: 'Nomor telepon tersebut sudah terdaftar. Silakan masuk.' };
    }
    if (fbRes.ok) {
      id = fbRes.uid;
    }
  }

  const now = new Date().toISOString();
  const progress = sanitizeProgress(input.initialProgress);
  const signupIp = (input.ip || '').slice(0, 64);
  const signupDevice = (input.device || '').slice(0, 80);

  db.prepare(`
    INSERT INTO users (
      id, name, email, phone, role, password_hash, signup_ip, signup_device,
      created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', '[]', '{}', 1)
  `).run(
    id,
    resolvedName,
    fbEmail,
    phone,
    resolvedRole,
    resolvedPasswordHash,
    signupIp,
    signupDevice,
    now,
    now,
    JSON.stringify(progress)
  );
  db.prepare(`DELETE FROM email_otps WHERE email = ? AND purpose = ?`).run(targetKey, purpose);

  recordAuthEvent({
    userId: id,
    name: resolvedName,
    email: phone,
    role: resolvedRole,
    provider: 'phone',
    eventType: 'signup',
    ip: signupIp,
    device: signupDevice,
  });

  const createdRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as unknown as UserRow;
  const token = createSession(id);
  return { ok: true, user: rowToPublicUser(createdRow), token };
}

export function getSessionUser(token: string): PublicUser | null {
  if (!token) return null;
  const db = getDb();
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(`
      SELECT u.*
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.expires_at > ?
    `)
    .get(token, nowIso) as unknown as UserRow | undefined;
  if (row) return rowToPublicUser(row);

  const payload = verifySessionToken(token);
  if (!payload) return null;

  const existingUser = db.prepare(`SELECT id FROM users WHERE id = ?`).get(payload.uid) as { id: string } | undefined;
  if (existingUser) {
    // User explicitly logged out on this container (sessions row was deleted)
    return null;
  }

  // Serverless cold-start container recovery from signed session token
  db.prepare(`
    INSERT OR IGNORE INTO users (
      id, name, email, phone, role, password_hash, signup_ip, signup_device,
      created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json, email_verified
    ) VALUES (?, ?, ?, ?, ?, '', '', '', ?, ?, ?, '[]', '[]', '{}', 1)
  `).run(
    payload.uid,
    payload.name,
    payload.email,
    payload.phone || '',
    payload.role,
    payload.createdAt,
    nowIso,
    JSON.stringify(DEFAULT_PROGRESS)
  );
  db.prepare(`
    INSERT OR IGNORE INTO sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(token, payload.uid, nowIso, new Date(payload.exp).toISOString());

  const restored = db.prepare(`SELECT * FROM users WHERE id = ?`).get(payload.uid) as unknown as UserRow | undefined;
  return restored ? rowToPublicUser(restored) : null;
}

export function revokeSession(token: string): void {
  if (!token) return;
  const db = getDb();
  db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

export function updateUserProfile(
  userId: string,
  patch: { name?: string; role?: string }
): PublicUser | null {
  const db = getDb();
  const existing = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  if (!existing) return null;

  const nextName =
    typeof patch.name === 'string' && patch.name.trim().length >= 2
      ? patch.name.trim().slice(0, 60)
      : existing.name;
  const nextRole =
    typeof patch.role === 'string' && patch.role.trim().length >= 2
      ? patch.role.trim().slice(0, 40)
      : existing.role;

  db.prepare(`UPDATE users SET name = ?, role = ? WHERE id = ?`).run(nextName, nextRole, userId);
  const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow;
  return rowToPublicUser(updated);
}

export function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): { ok: true } | { ok: false; error: string } {
  const passwordError = getPasswordValidationError(newPassword);
  if (passwordError) {
    return { ok: false, error: passwordError };
  }
  const db = getDb();
  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  if (!row) {
    return { ok: false, error: 'Akun tidak ditemukan.' };
  }
  if (!verifyPassword(currentPassword, row.password_hash)) {
    return { ok: false, error: 'Kata sandi saat ini tidak sesuai.' };
  }
  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(hashPassword(newPassword), userId);
  return { ok: true };
}

export function syncUserWorkspace(
  userId: string,
  patch: {
    progress?: Partial<UserProgressData>;
    bookmarks?: string[];
    savedPlots?: SavedPlot[];
    notes?: Record<string, string>;
  }
): PublicUser | null {
  const db = getDb();
  const existing = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  if (!existing) return null;

  let progressJson = existing.progress_json;
  let bookmarksJson = existing.bookmarks_json;
  let savedPlotsJson = existing.saved_plots_json;
  let notesJson = existing.notes_json;

  if (patch.progress) {
    progressJson = JSON.stringify(sanitizeProgress(patch.progress));
  }
  if (Array.isArray(patch.bookmarks)) {
    const clean = Array.from(
      new Set(patch.bookmarks.filter((b) => typeof b === 'string').map((b) => b.slice(0, 80)))
    ).slice(0, 120);
    bookmarksJson = JSON.stringify(clean);
  }
  if (Array.isArray(patch.savedPlots)) {
    const clean = patch.savedPlots
      .filter((p) => p && typeof p.title === 'string' && Array.isArray(p.exprs))
      .slice(0, 30)
      .map((p) => ({
        id: String(p.id || `plot_${Date.now()}`).slice(0, 40),
        title: p.title.trim().slice(0, 60) || 'Grafik Tersimpan',
        exprs: p.exprs.filter((e) => typeof e === 'string').slice(0, 4).map((e) => e.slice(0, 80)),
        createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString(),
      }));
    savedPlotsJson = JSON.stringify(clean);
  }
  if (patch.notes && typeof patch.notes === 'object') {
    const cleanNotes: Record<string, string> = {};
    for (const [k, v] of Object.entries(patch.notes)) {
      if (typeof v === 'string' && v.trim()) {
        cleanNotes[String(k).slice(0, 40)] = v.slice(0, 2000);
      }
    }
    notesJson = JSON.stringify(cleanNotes);
  }

  db.prepare(`
    UPDATE users
    SET progress_json = ?, bookmarks_json = ?, saved_plots_json = ?, notes_json = ?
    WHERE id = ?
  `).run(progressJson, bookmarksJson, savedPlotsJson, notesJson, userId);

  const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow;
  return rowToPublicUser(updated);
}

export function listRegisteredUsers(): AdminUserSummary[] {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM users ORDER BY created_at DESC`).all() as unknown as UserRow[];
  return rows.map((row) => {
    const pub = rowToPublicUser(row);
    return {
      id: pub.id,
      name: pub.name,
      email: pub.email,
      phone: pub.phone || '',
      emailVerified: pub.emailVerified,
      role: pub.role,
      xp: pub.progress.xp,
      visitedCount: Object.keys(pub.progress.visited).length,
      sessionsCompleted: pub.progress.sessionsCompleted,
      bookmarksCount: pub.bookmarks.length,
      savedPlotsCount: pub.savedPlots.length,
      notesCount: Object.keys(pub.notes).length,
      signupIp: pub.signupIp,
      signupDevice: pub.signupDevice,
      createdAt: pub.createdAt,
      lastLoginAt: pub.lastLoginAt,
    };
  });
}

export function getRegisteredUserById(userId: string): PublicUser | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow | undefined;
  return row ? rowToPublicUser(row) : null;
}

export function deleteRegisteredUser(userId: string): boolean {
  const db = getDb();
  const res = db.prepare(`DELETE FROM users WHERE id = ?`).run(userId);
  return Number(res.changes) > 0;
}

export function updateUserRoleByAdmin(userId: string, role: string): PublicUser | null {
  const cleanRole = role.trim().slice(0, 40);
  if (cleanRole.length < 2) return null;
  const db = getDb();
  const existing = db.prepare(`SELECT id FROM users WHERE id = ?`).get(userId) as { id: string } | undefined;
  if (!existing) return null;
  db.prepare(`UPDATE users SET role = ? WHERE id = ?`).run(cleanRole, userId);
  const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as unknown as UserRow;
  return rowToPublicUser(updated);
}

export function listAuthEvents(limit = 150): AuthEventRecord[] {
  const db = getDb();
  const safeLimit = Math.min(500, Math.max(1, Math.floor(limit)));
  const rows = db
    .prepare(`SELECT * FROM auth_events ORDER BY created_at DESC LIMIT ?`)
    .all(safeLimit) as unknown as {
    id: string;
    user_id: string;
    name: string;
    email: string;
    role: string;
    provider: string;
    event_type: string;
    ip: string;
    device: string;
    created_at: string;
  }[];

  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    name: r.name,
    email: r.email,
    role: r.role,
    provider: r.provider === 'google' ? 'google' : r.provider === 'phone' ? 'phone' : 'email',
    eventType: r.event_type === 'signup' ? 'signup' : 'login',
    ip: r.ip,
    device: r.device,
    createdAt: r.created_at,
  }));
}

export function getLeaderboard(limit = 10): LeaderboardEntry[] {
  const db = getDb();
  const rows = db.prepare(`SELECT name, role, progress_json FROM users`).all() as unknown as {
    name: string;
    role: string;
    progress_json: string;
  }[];

  const scored = rows.map((r) => {
    let prog = DEFAULT_PROGRESS;
    try {
      prog = sanitizeProgress(JSON.parse(r.progress_json));
    } catch {
      // ignore
    }
    const parts = r.name.trim().split(/\s+/);
    const displayName =
      parts.length > 1 ? `${parts[0]} ${parts[1].slice(0, 1).toUpperCase()}.` : parts[0];
    return {
      displayName,
      role: r.role,
      xp: prog.xp,
      visitedCount: Object.keys(prog.visited).length,
      streakCount: prog.streak.count,
    };
  });

  scored.sort((a, b) => b.xp - a.xp || b.visitedCount - a.visitedCount);
  return scored.slice(0, limit).map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));
}
