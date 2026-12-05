import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type { ProgressState } from './progress';

export interface SavedPlotItem {
  id: string;
  title: string;
  exprs: string[];
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  emailVerified?: boolean;
  provider?: 'firebase' | 'server';
  createdAt: string;
  lastLoginAt: string;
  progress: ProgressState;
  bookmarks: string[];
  savedPlots: SavedPlotItem[];
  notes: Record<string, string>;
}

interface WorkspacePatch {
  progress?: ProgressState;
  bookmarks?: string[];
  savedPlots?: SavedPlotItem[];
  notes?: Record<string, string>;
}

interface AuthContextValue {
  user: AuthUser | null;
  isOwner: boolean;
  loading: boolean;
  bookmarks: string[];
  savedPlots: SavedPlotItem[];
  notes: Record<string, string>;
  login: (
    identifier: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; code?: string; user?: AuthUser }>;
  loginWithGoogle: (
    role?: string,
    initialProgress?: ProgressState
  ) => Promise<{ ok: boolean; error?: string; code?: string; user?: AuthUser }>;
  requestSignupOtp: (input: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    code?: string;
    expiresInSec?: number;
    deliveryMode?: 'email' | 'firebase_link';
    otpToken?: string;
    verificationToken?: string;
  }>;
  verifySignupOtp: (input: {
    email: string;
    code: string;
    otpToken?: string;
    initialProgress?: ProgressState;
  }) => Promise<{ ok: boolean; error?: string; user?: AuthUser }>;
  confirmSignupEmailLink: (input: {
    email: string;
    password?: string;
    verificationToken?: string;
    initialProgress?: ProgressState;
  }) => Promise<{ ok: boolean; code?: string; error?: string; user?: AuthUser }>;
  loginWithPhone: (
    phone: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; code?: string; user?: AuthUser }>;
  requestPhoneOtp: (input: {
    mode: 'signup';
    phone: string;
    name: string;
    password: string;
    role?: string;
  }) => Promise<{
    ok: boolean;
    error?: string;
    code?: string;
    phone?: string;
    expiresInSec?: number;
    deliveryMode?: 'whatsapp' | 'sms';
    otpToken?: string;
  }>;
  verifyPhoneOtp: (input: {
    mode: 'signup';
    phone: string;
    code: string;
    otpToken?: string;
    initialProgress?: ProgressState;
  }) => Promise<{ ok: boolean; error?: string; user?: AuthUser }>;
  requestEmailVerifyOtp: () => Promise<{
    ok: boolean;
    error?: string;
    expiresInSec?: number;
  }>;
  confirmEmailVerifyOtp: (code: string) => Promise<{ ok: boolean; error?: string; user?: AuthUser }>;
  logout: () => Promise<void>;
  updateProfile: (patch: { name?: string; role?: string }) => Promise<{ ok: boolean; error?: string }>;
  toggleBookmark: (key: string) => void;
  savePlotPreset: (title: string, exprs: string[]) => void;
  deletePlotPreset: (id: string) => void;
  saveTopicNote: (topicId: string, content: string) => void;
  syncProgressToCloud: (progress: ProgressState) => void;
  getOwnerHeaders: () => Promise<Record<string, string>>;
}

const OWNER_EMAIL = 'ahmadrifai7508@gmail.com';
const LEGACY_TOKEN_KEY = 'mathripay_auth_token';
const GUEST_BOOKMARKS_KEY = 'mathripay_guest_bookmarks';
const GUEST_PLOTS_KEY = 'mathripay_guest_plots';
const GUEST_NOTES_KEY = 'mathripay_guest_notes';
const ALLOWED_ROLES = ['Pelajar SMA', 'Mahasiswa Teknik', 'Insinyur / Praktisi', 'Pengajar / Dosen', 'Umum'] as const;

let inMemorySessionToken = '';

const DEFAULT_PROGRESS: ProgressState = {
  xp: 0,
  streak: { count: 0, lastDay: null },
  visited: {},
  topics: {},
  sessionsCompleted: 0,
};

function clampRole(role?: string): string {
  if (role && (ALLOWED_ROLES as readonly string[]).includes(role)) return role;
  return 'Pelajar SMA';
}

function clampName(raw?: string | null, fallback = 'Pelajar Studio'): string {
  const clean = (raw || '').trim().slice(0, 60);
  return clean.length >= 2 ? clean : fallback;
}

function parseFirebaseDisplayMeta(
  raw?: string | null,
  fallbackName = 'Pelajar Studio'
): { name: string; role?: string } {
  let text = (raw || '').trim();
  if (!text) return { name: fallbackName };
  if (text.endsWith(' | pending')) {
    text = text.slice(0, -' | pending'.length).trim();
  }
  const sep = text.lastIndexOf(' | ');
  if (sep !== -1) {
    const candidateRole = text.slice(sep + 3).trim();
    const candidateName = clampName(text.slice(0, sep), fallbackName);
    if ((ALLOWED_ROLES as readonly string[]).includes(candidateRole)) {
      return { name: candidateName, role: candidateRole };
    }
    return { name: candidateName };
  }
  return { name: clampName(text, fallbackName) };
}

function anonymizeDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Pelajar';
  if (parts.length === 1) return parts[0].slice(0, 40);
  return `${parts[0]} ${parts[1].slice(0, 1).toUpperCase()}.`.slice(0, 40);
}

function clampProgress(input?: Partial<ProgressState>): ProgressState {
  const xp = Math.min(1000000, Math.max(0, Math.round(Number(input?.xp) || 0)));
  const sessionsCompleted = Math.min(
    100000,
    Math.max(0, Math.round(Number(input?.sessionsCompleted) || 0))
  );
  const streakCount = Math.min(
    36500,
    Math.max(0, Math.round(Number(input?.streak?.count) || 0))
  );
  const lastDay = typeof input?.streak?.lastDay === 'string' ? input.streak.lastDay.slice(0, 20) : null;
  const visited: Record<string, boolean> = {};
  if (input?.visited && typeof input.visited === 'object') {
    for (const [k, v] of Object.entries(input.visited).slice(0, 100)) {
      if (v) visited[String(k).slice(0, 40)] = true;
    }
  }
  const topics: Record<string, { answered: number; right: number }> = {};
  if (input?.topics && typeof input.topics === 'object') {
    for (const [k, v] of Object.entries(input.topics).slice(0, 100)) {
      if (v && typeof v === 'object') {
        topics[String(k).slice(0, 40)] = {
          answered: Math.max(0, Number(v.answered) || 0),
          right: Math.max(0, Number(v.right) || 0),
        };
      }
    }
  }
  return { xp, streak: { count: streakCount, lastDay }, visited, topics, sessionsCompleted };
}

function clampBookmarks(input?: string[]): string[] {
  if (!Array.isArray(input)) return [];
  return Array.from(
    new Set(input.filter((b) => typeof b === 'string' && b.trim()).map((b) => b.slice(0, 80)))
  ).slice(0, 120);
}

function clampSavedPlots(input?: SavedPlotItem[]): SavedPlotItem[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((p) => p && typeof p.title === 'string' && Array.isArray(p.exprs))
    .slice(0, 30)
    .map((p) => ({
      id: String(p.id || `plot_${Date.now()}`).slice(0, 40),
      title: p.title.trim().slice(0, 60) || 'Grafik Matematika',
      exprs: p.exprs.filter((e) => typeof e === 'string').slice(0, 4).map((e) => e.slice(0, 80)),
      createdAt: typeof p.createdAt === 'string' ? p.createdAt.slice(0, 40) : new Date().toISOString(),
    }));
}

function clampNotes(input?: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  if (!input || typeof input !== 'object') return out;
  for (const [k, v] of Object.entries(input).slice(0, 50)) {
    if (typeof v === 'string' && v.trim()) {
      out[String(k).slice(0, 40)] = v.slice(0, 2000);
    }
  }
  return out;
}

function detectDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Web Browser';
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  const isAndroid = /Android/i.test(ua);
  const browser = /CriOS|Chrome/i.test(ua)
    ? 'Chrome'
    : /Safari/i.test(ua)
      ? 'Safari'
      : /Firefox|FxiOS/i.test(ua)
        ? 'Firefox'
        : 'Browser';
  const os = isIOS ? 'iOS' : isAndroid ? 'Android' : /Mac/i.test(ua) ? 'macOS' : /Win/i.test(ua) ? 'Windows' : 'Web';
  return `${browser} · ${os}`.slice(0, 80);
}

function timestampToIso(ts: unknown): string {
  if (ts && typeof (ts as Timestamp).toDate === 'function') {
    return (ts as Timestamp).toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  if (inMemorySessionToken) {
    headers.Authorization = `Bearer ${inMemorySessionToken}`;
  }
  return headers;
}

function makeSafeFirestoreId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return clean || `id_${Date.now().toString(36)}`;
}

async function fetchApiJson<T extends Record<string, unknown>>(
  url: string,
  init?: RequestInit
): Promise<
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; code?: string; error: string; data?: T }
> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const resp = await fetch(url, init);
      const raw = await resp.text();
      let parsed: (T & { code?: unknown; error?: unknown }) | null = null;
      if (raw) {
        try {
          parsed = JSON.parse(raw) as T & { code?: unknown; error?: unknown };
        } catch {
          parsed = null;
        }
      }
      if (
        !parsed &&
        (resp.status === 0 || resp.status === 502 || resp.status === 503 || resp.status === 504) &&
        attempt === 0
      ) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        continue;
      }
      if (!resp.ok) {
        const errMsg =
          parsed && typeof parsed.error === 'string' && parsed.error
            ? parsed.error
            : `Server sedang memulai ulang atau sibuk (HTTP ${resp.status}). Coba tekan tombol sekali lagi.`;
        return {
          ok: false,
          status: resp.status,
          code: parsed && typeof parsed.code === 'string' ? parsed.code : undefined,
          error: errMsg,
          data: (parsed || undefined) as T | undefined,
        };
      }
      return {
        ok: true,
        status: resp.status,
        data: (parsed || {}) as T,
      };
    } catch {
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        continue;
      }
      return {
        ok: false,
        status: 0,
        error: 'Koneksi ke server terputus. Periksa internet Anda lalu coba lagi.',
      };
    }
  }
  return {
    ok: false,
    status: 0,
    error: 'Koneksi ke server terputus. Periksa internet Anda lalu coba lagi.',
  };
}

async function writeFirestoreAuthEvent(
  uid: string,
  input: {
    name: string;
    contact: string;
    role: string;
    provider: 'google' | 'email' | 'phone';
    eventType: 'signup' | 'login';
  }
): Promise<void> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const cleanUid = makeSafeFirestoreId(uid);
  const eventId = makeSafeFirestoreId(
    `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
  );
  const safeName = clampName(input.name, 'Pelajar Studio');
  const safeContact = (input.contact || '').trim().slice(0, 120) || '—';
  const safeRole = clampRole(input.role);
  try {
    await setDoc(doc(db, 'auth_events', eventId), {
      id: eventId,
      uid: cleanUid,
      name: safeName,
      contact: safeContact,
      role: safeRole,
      provider: input.provider,
      eventType: input.eventType,
      device: detectDeviceLabel(),
      occurredAt: new Date().toISOString().slice(0, 40),
      createdAt: serverTimestamp(),
    });
  } catch {
    // non-fatal; SQLite keeps event log as backup
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pendingRoleRef = useRef<string | undefined>(undefined);
  const pendingProgressRef = useRef<ProgressState | undefined>(undefined);

  const skipNextAuthStateRef = useRef(false);

  const [guestBookmarks, setGuestBookmarks] = useState<string[]>(() =>
    readStorage<string[]>(GUEST_BOOKMARKS_KEY, [])
  );
  const [guestPlots, setGuestPlots] = useState<SavedPlotItem[]>(() =>
    readStorage<SavedPlotItem[]>(GUEST_PLOTS_KEY, [])
  );
  const [guestNotes, setGuestNotes] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(GUEST_NOTES_KEY, {})
  );

  const postFirebaseAuthEvent = useCallback(
    async (
      fbUser: FirebaseUser,
      eventType: 'signup' | 'login',
      role: string,
      name: string,
      provider: 'google' | 'email' | 'phone' = 'google'
    ) => {
      try {
        const idToken = await fbUser.getIdToken();
        await fetch('/api/auth/event', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Firebase-Token': idToken,
          },
          body: JSON.stringify({ eventType, role, name, provider }),
        });
      } catch {
        // ignore network issues on analytics log
      }
    },
    []
  );

  const hydrateFirebaseUser = useCallback(
    async (
      fbUser: FirebaseUser,
      roleHint?: string,
      progressHint?: ProgressState,
      isInteractiveSignIn = false,
      skipServerEvent = false
    ): Promise<AuthUser> => {
      const uid = fbUser.uid;
      const fbProvider: 'google' | 'email' = fbUser.providerData.some(
        (p) => p.providerId === 'google.com'
      )
        ? 'google'
        : 'email';
      const profileRef = doc(db, 'users', uid);
      const privateRef = doc(db, 'users', uid, 'private', 'info');
      const workspaceRef = doc(db, 'users', uid, 'workspace', 'data');
      const leaderboardRef = doc(db, 'leaderboard', uid);

      let profileSnap;
      try {
        profileSnap = await getDoc(profileRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }

      const parsedMeta = parseFirebaseDisplayMeta(
        fbUser.displayName,
        fbUser.email?.split('@')[0] || 'Pelajar Studio'
      );
      const fullName = parsedMeta.name;
      const email = (fbUser.email || '').trim().toLowerCase().slice(0, 120);

      if (!profileSnap.exists()) {
        const initProg = clampProgress(progressHint || DEFAULT_PROGRESS);
        const initBookmarks = clampBookmarks(guestBookmarks);
        const initPlots = clampSavedPlots(guestPlots);
        const initNotes = clampNotes(guestNotes);
        const chosenRole = clampRole(roleHint || parsedMeta.role);
        const visitedCount = Math.min(100, Object.keys(initProg.visited).length);

        const batch = writeBatch(db);
        batch.set(profileRef, {
          uid,
          displayName: fullName,
          role: chosenRole,
          xp: initProg.xp,
          visitedCount,
          sessionsCompleted: initProg.sessionsCompleted,
          streakCount: initProg.streak.count,
          bookmarksCount: initBookmarks.length,
          savedPlotsCount: initPlots.length,
          notesCount: Object.keys(initNotes).length,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(privateRef, {
          uid,
          fullName,
          email,
          signupDevice: detectDeviceLabel(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(workspaceRef, {
          uid,
          progress: initProg,
          bookmarks: initBookmarks,
          savedPlots: initPlots,
          notes: initNotes,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(leaderboardRef, {
          uid,
          displayName: anonymizeDisplayName(fullName),
          role: chosenRole,
          xp: initProg.xp,
          visitedCount,
          streakCount: initProg.streak.count,
          updatedAt: serverTimestamp(),
        });

        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
        }

        void writeFirestoreAuthEvent(uid, {
          name: fullName,
          contact: email,
          role: chosenRole,
          provider: fbProvider,
          eventType: 'signup',
        });
        if (!skipServerEvent) {
          void postFirebaseAuthEvent(fbUser, 'signup', chosenRole, fullName, fbProvider);
        }

        const nowIso = new Date().toISOString();
        return {
          id: uid,
          name: fullName,
          email,
          role: chosenRole,
          emailVerified: fbUser.emailVerified,
          provider: 'firebase',
          createdAt: nowIso,
          lastLoginAt: nowIso,
          progress: initProg,
          bookmarks: initBookmarks,
          savedPlots: initPlots,
          notes: initNotes,
        };
      }

      const pData = profileSnap.data();
      let privData: Record<string, unknown> | undefined;
      let wsData: Record<string, unknown> | undefined;

      try {
        const [privSnap, wsSnap] = await Promise.all([getDoc(privateRef), getDoc(workspaceRef)]);
        privData = privSnap.exists() ? privSnap.data() : undefined;
        wsData = wsSnap.exists() ? wsSnap.data() : undefined;
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${uid}/workspace/data`);
      }

      const resolvedName = clampName(String(privData?.fullName || pData.displayName || fullName));
      const resolvedRole = clampRole(String(pData.role || roleHint || ''));

      if (isInteractiveSignIn) {
        try {
          const loginBatch = writeBatch(db);
          loginBatch.update(profileRef, {
            displayName: String(pData.displayName || fullName),
            role: resolvedRole,
            updatedAt: serverTimestamp(),
          });
          if (privData) {
            loginBatch.update(privateRef, {
              fullName: resolvedName,
              email: String(privData.email || email),
              signupDevice: detectDeviceLabel(),
              updatedAt: serverTimestamp(),
            });
          }
          await loginBatch.commit();
        } catch {
          // non-fatal if timestamp refresh fails
        }
        void writeFirestoreAuthEvent(uid, {
          name: resolvedName,
          contact: String(privData?.email || email),
          role: resolvedRole,
          provider: fbProvider,
          eventType: 'login',
        });
        if (!skipServerEvent) {
          void postFirebaseAuthEvent(fbUser, 'login', resolvedRole, resolvedName, fbProvider);
        }
      }

      return {
        id: uid,
        name: resolvedName,
        email: String(privData?.email || email),
        role: resolvedRole,
        emailVerified: fbUser.emailVerified,
        provider: 'firebase',
        createdAt: timestampToIso(pData.createdAt),
        lastLoginAt: isInteractiveSignIn ? new Date().toISOString() : timestampToIso(pData.updatedAt),
        progress: clampProgress((wsData?.progress as Partial<ProgressState>) || DEFAULT_PROGRESS),
        bookmarks: clampBookmarks((wsData?.bookmarks as string[]) || []),
        savedPlots: clampSavedPlots((wsData?.savedPlots as SavedPlotItem[]) || []),
        notes: clampNotes((wsData?.notes as Record<string, string>) || {}),
      };
    },
    [guestBookmarks, guestNotes, guestPlots, postFirebaseAuthEvent]
  );

  // Check Firebase redirect results (for iOS standalone PWA) + Firebase Auth state + SQLite session
  useEffect(() => {
    let active = true;
    void getRedirectResult(auth)
      .then(async (cred) => {
        if (cred?.user && cred.user.emailVerified && active) {
          const hydrated = await hydrateFirebaseUser(cred.user, undefined, undefined, true);
          if (active) setUser(hydrated);
        }
      })
      .catch(() => {
        // ignore if no pending redirect
      });

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && fbUser.emailVerified) {
        if (skipNextAuthStateRef.current) {
          skipNextAuthStateRef.current = false;
          if (active) setLoading(false);
          return;
        }
        try {
          const hydrated = await hydrateFirebaseUser(
            fbUser,
            pendingRoleRef.current,
            pendingProgressRef.current
          );
          pendingRoleRef.current = undefined;
          pendingProgressRef.current = undefined;
          if (active) setUser(hydrated);
        } catch {
          // error already logged via handleFirestoreError
        } finally {
          if (active) setLoading(false);
        }
        return;
      }

      // Fall back to server SQLite session if no verified Firebase user signed in
      try {
        localStorage.removeItem(LEGACY_TOKEN_KEY);
      } catch {
        // ignore
      }
      fetchApiJson<{ user?: AuthUser }>('/api/auth/me', {
        headers: authHeaders(),
        credentials: 'include',
      })
        .then((res) => {
          if (active) {
            setUser(res.ok && res.data.user ? { ...res.data.user, provider: 'server' } : null);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
      unsub();
    };
  }, [hydrateFirebaseUser]);

  const persistWorkspace = useCallback(
    async (patch: WorkspacePatch, activeUserOverride?: AuthUser | null) => {
      const targetUser = activeUserOverride ?? user;
      if (!targetUser) return;

      if (targetUser.provider === 'firebase' && auth.currentUser) {
        const uid = auth.currentUser.uid;
        const nextProgress = clampProgress(patch.progress ?? targetUser.progress);
        const nextBookmarks = clampBookmarks(patch.bookmarks ?? targetUser.bookmarks);
        const nextPlots = clampSavedPlots(patch.savedPlots ?? targetUser.savedPlots);
        const nextNotes = clampNotes(patch.notes ?? targetUser.notes);
        const visitedCount = Math.min(100, Object.keys(nextProgress.visited).length);
        const role = clampRole(targetUser.role);

        const batch = writeBatch(db);
        batch.update(doc(db, 'users', uid), {
          xp: nextProgress.xp,
          visitedCount,
          sessionsCompleted: nextProgress.sessionsCompleted,
          streakCount: nextProgress.streak.count,
          bookmarksCount: nextBookmarks.length,
          savedPlotsCount: nextPlots.length,
          notesCount: Object.keys(nextNotes).length,
          updatedAt: serverTimestamp(),
        });
        batch.update(doc(db, 'users', uid, 'workspace', 'data'), {
          progress: nextProgress,
          bookmarks: nextBookmarks,
          savedPlots: nextPlots,
          notes: nextNotes,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'leaderboard', uid), {
          uid,
          displayName: anonymizeDisplayName(targetUser.name),
          role,
          xp: nextProgress.xp,
          visitedCount,
          streakCount: nextProgress.streak.count,
          updatedAt: serverTimestamp(),
        });

        try {
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${uid}/workspace/data`);
        }
        return;
      }

      try {
        const resp = await fetch('/api/auth/workspace', {
          method: 'PUT',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          credentials: 'include',
          body: JSON.stringify(patch),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.user) setUser({ ...data.user, provider: 'server' });
        }
      } catch {
        // ignore offline sync failures
      }
    },
    [user]
  );

  const loginWithGoogle = async (role?: string, initialProgress?: ProgressState) => {
    try {
      pendingRoleRef.current = role;
      pendingProgressRef.current = initialProgress;
      skipNextAuthStateRef.current = true;
      const cred = await signInWithPopup(auth, googleProvider);
      const hydrated = await hydrateFirebaseUser(cred.user, role, initialProgress, true);
      setUser(hydrated);
      return { ok: true, user: hydrated };
    } catch (error) {
      skipNextAuthStateRef.current = false;
      const msg = error instanceof Error ? error.message : String(error);
      const isStandalone =
        typeof window !== 'undefined' &&
        (window.matchMedia('(display-mode: standalone)').matches ||
          (window.navigator as unknown as { standalone?: boolean }).standalone === true);
      if (
        isStandalone &&
        (msg.includes('popup-blocked') || msg.includes('operation-not-supported-in-this-environment'))
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return { ok: false, error: 'Mengalihkan ke halaman masuk Google...' };
        } catch {
          // fall through to standard message
        }
      }
      if (msg.includes('unauthorized-domain')) {
        const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'domain ini';
        return {
          ok: false,
          error: `Domain "${currentHost}" belum ditambahkan ke Authorized Domains Firebase Authentication. Tambahkan domain tersebut di Firebase Console, atau masuk menggunakan Email / No. Telepon.`,
        };
      }
      if (msg.includes('popup-closed-by-user')) {
        return { ok: false, error: 'Jendela login Google ditutup sebelum selesai.' };
      }
      if (msg.includes('popup-blocked') || msg.includes('operation-not-supported-in-this-environment')) {
        return {
          ok: false,
          code: 'POPUP_BLOCKED',
          error:
            'Popup Google diblokir oleh pratinjau aplikasi/browser. Buka halaman ini di tab browser penuh atau gunakan Via Email (Gmail).',
        };
      }
      return { ok: false, error: 'Gagal masuk dengan Google Firebase.' };
    }
  };

  const login = async (identifier: string, password: string) => {
    const res = await fetchApiJson<{ user?: AuthUser; token?: string }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ identifier, password }),
    });
    if (!res.ok || !res.data.user) {
      return { ok: false, code: res.ok ? undefined : res.code, error: res.ok ? 'Gagal masuk.' : res.error };
    }
    if (res.data.token) {
      inMemorySessionToken = String(res.data.token);
    }
    let nextUser: AuthUser = { ...res.data.user, provider: 'server' };
    const cleanId = identifier.trim();
    if (cleanId.includes('@') && nextUser.emailVerified) {
      try {
        skipNextAuthStateRef.current = true;
        pendingRoleRef.current = nextUser.role;
        pendingProgressRef.current = nextUser.progress;
        const cred = await signInWithEmailAndPassword(auth, cleanId.toLowerCase(), password);
        if (cred.user.emailVerified) {
          nextUser = await hydrateFirebaseUser(cred.user, nextUser.role, nextUser.progress, true, true);
        } else {
          skipNextAuthStateRef.current = false;
        }
      } catch {
        skipNextAuthStateRef.current = false;
      }
    }
    setUser(nextUser);
    return { ok: true, user: nextUser };
  };

  const requestSignupOtp = async (input: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) => {
    const res = await fetchApiJson<{
      expiresInSec?: number;
      deliveryMode?: string;
      otpToken?: string;
      verificationToken?: string;
    }>('/api/auth/signup/request-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      return {
        ok: false,
        code: res.code,
        error: res.error || 'Gagal mengirim kode verifikasi.',
      };
    }
    return {
      ok: true,
      expiresInSec: Number(res.data.expiresInSec) || 600,
      deliveryMode: (res.data.deliveryMode === 'firebase_link' ? 'firebase_link' : 'email') as
        | 'email'
        | 'firebase_link',
      otpToken: typeof res.data.otpToken === 'string' ? res.data.otpToken : undefined,
      verificationToken:
        typeof res.data.verificationToken === 'string' ? res.data.verificationToken : undefined,
    };
  };

  const verifySignupOtp = async (input: {
    email: string;
    code: string;
    otpToken?: string;
    initialProgress?: ProgressState;
  }) => {
    const res = await fetchApiJson<{ user?: AuthUser; token?: string }>(
      '/api/auth/signup/verify-otp',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(input),
      }
    );
    if (!res.ok || !res.data.user) {
      return { ok: false, error: res.ok ? 'Kode verifikasi tidak valid.' : res.error };
    }
    if (res.data.token) {
      inMemorySessionToken = String(res.data.token);
    }
    const nextUser: AuthUser = { ...res.data.user, provider: 'server' };
    setUser(nextUser);
    if (guestBookmarks.length || guestPlots.length || Object.keys(guestNotes).length) {
      await persistWorkspace(
        {
          bookmarks: guestBookmarks,
          savedPlots: guestPlots,
          notes: guestNotes,
        },
        nextUser
      );
    }
    return { ok: true, user: nextUser };
  };

  const confirmSignupEmailLink = async (input: {
    email: string;
    password?: string;
    verificationToken?: string;
    initialProgress?: ProgressState;
  }) => {
    const res = await fetchApiJson<{ user?: AuthUser; token?: string }>(
      '/api/auth/signup/confirm-email-link',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: input.email,
          verificationToken: input.verificationToken,
          initialProgress: input.initialProgress,
        }),
      }
    );
    if (!res.ok || !res.data.user) {
      return {
        ok: false,
        code: res.ok ? undefined : res.code,
        error: res.ok ? 'Email belum terverifikasi.' : res.error,
      };
    }
    if (res.data.token) {
      inMemorySessionToken = String(res.data.token);
    }
    let nextUser: AuthUser = { ...res.data.user, provider: 'server' };
    if (input.password) {
      try {
        skipNextAuthStateRef.current = true;
        pendingRoleRef.current = nextUser.role;
        pendingProgressRef.current = nextUser.progress;
        const cred = await signInWithEmailAndPassword(
          auth,
          input.email.trim().toLowerCase(),
          input.password
        );
        if (cred.user.emailVerified) {
          nextUser = await hydrateFirebaseUser(cred.user, nextUser.role, nextUser.progress, false, true);
        } else {
          skipNextAuthStateRef.current = false;
        }
      } catch {
        skipNextAuthStateRef.current = false;
      }
    }
    setUser(nextUser);
    if (guestBookmarks.length || guestPlots.length || Object.keys(guestNotes).length) {
      await persistWorkspace(
        {
          bookmarks: guestBookmarks,
          savedPlots: guestPlots,
          notes: guestNotes,
        },
        nextUser
      );
    }
    return { ok: true, user: nextUser };
  };

  const loginWithPhone = async (phone: string, password: string) => {
    const res = await fetchApiJson<{ user?: AuthUser; token?: string }>('/api/auth/phone/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ phone, password }),
    });
    if (!res.ok || !res.data.user) {
      return { ok: false, code: res.ok ? undefined : res.code, error: res.ok ? 'Gagal masuk.' : res.error };
    }
    if (res.data.token) {
      inMemorySessionToken = String(res.data.token);
    }
    const nextUser: AuthUser = { ...res.data.user, provider: 'server' };
    setUser(nextUser);
    return { ok: true, user: nextUser };
  };

  const requestPhoneOtp = async (input: {
    mode: 'signup';
    phone: string;
    name: string;
    password: string;
    role?: string;
  }) => {
    const res = await fetchApiJson<{
      phone?: string;
      expiresInSec?: number;
      deliveryMode?: string;
      otpToken?: string;
    }>('/api/auth/phone/request-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      return {
        ok: false,
        code: res.code,
        error: res.error || 'Gagal mengirim kode verifikasi ke nomor telepon.',
      };
    }
    return {
      ok: true,
      phone: String(res.data.phone || input.phone),
      expiresInSec: Number(res.data.expiresInSec) || 600,
      deliveryMode: (res.data.deliveryMode === 'whatsapp' ? 'whatsapp' : 'sms') as
        | 'whatsapp'
        | 'sms',
      otpToken: typeof res.data.otpToken === 'string' ? res.data.otpToken : undefined,
    };
  };

  const verifyPhoneOtp = async (input: {
    mode: 'signup';
    phone: string;
    code: string;
    otpToken?: string;
    initialProgress?: ProgressState;
  }) => {
    const res = await fetchApiJson<{ user?: AuthUser; token?: string }>(
      '/api/auth/phone/verify-otp',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(input),
      }
    );
    if (!res.ok || !res.data.user) {
      return { ok: false, error: res.ok ? 'Kode verifikasi tidak valid.' : res.error };
    }
    if (res.data.token) {
      inMemorySessionToken = String(res.data.token);
    }
    const nextUser: AuthUser = { ...res.data.user, provider: 'server' };
    setUser(nextUser);
    if (guestBookmarks.length || guestPlots.length || Object.keys(guestNotes).length) {
      await persistWorkspace(
        {
          bookmarks: guestBookmarks,
          savedPlots: guestPlots,
          notes: guestNotes,
        },
        nextUser
      );
    }
    return { ok: true, user: nextUser };
  };

  const requestEmailVerifyOtp = async () => {
    const res = await fetchApiJson<{ expiresInSec?: number }>('/api/auth/otp/request-verify', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
    });
    if (!res.ok) {
      return { ok: false, error: res.error || 'Gagal mengirim kode OTP.' };
    }
    return {
      ok: true,
      expiresInSec: Number(res.data.expiresInSec) || 600,
    };
  };

  const confirmEmailVerifyOtp = async (code: string) => {
    const res = await fetchApiJson<{ user?: AuthUser }>('/api/auth/otp/confirm-verify', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify({ code }),
    });
    if (!res.ok || !res.data.user) {
      return { ok: false, error: res.ok ? 'Kode OTP tidak sesuai.' : res.error };
    }
    const nextUser: AuthUser = { ...res.data.user, provider: 'server' };
    setUser(nextUser);
    return { ok: true, user: nextUser };
  };

  const logout = async () => {
    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: authHeaders(),
        credentials: 'include',
      });
    } catch {
      // ignore
    }
    inMemorySessionToken = '';
    try {
      localStorage.removeItem(LEGACY_TOKEN_KEY);
    } catch {
      // ignore
    }
    setUser(null);
  };

  const updateProfile = async (patch: { name?: string; role?: string }) => {
    if (user?.provider === 'firebase' && auth.currentUser) {
      const uid = auth.currentUser.uid;
      const nextName = clampName(patch.name ?? user.name);
      const nextRole = clampRole(patch.role ?? user.role);
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', uid), {
        displayName: nextName,
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', uid, 'private', 'info'), {
        fullName: nextName,
        email: user.email,
        signupDevice: detectDeviceLabel(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'leaderboard', uid), {
        uid,
        displayName: anonymizeDisplayName(nextName),
        role: nextRole,
        xp: user.progress.xp,
        visitedCount: Object.keys(user.progress.visited).length,
        streakCount: user.progress.streak.count,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
        setUser((prev) => (prev ? { ...prev, name: nextName, role: nextRole } : prev));
        return { ok: true };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }

    const res = await fetchApiJson<{ user?: AuthUser }>('/api/auth/profile', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(patch),
    });
    if (!res.ok || !res.data.user) {
      return { ok: false, error: res.ok ? 'Gagal memperbarui profil.' : res.error };
    }
    setUser({ ...res.data.user, provider: 'server' });
    return { ok: true };
  };

  const bookmarks = user ? user.bookmarks : guestBookmarks;
  const savedPlots = user ? user.savedPlots : guestPlots;
  const notes = user ? user.notes : guestNotes;

  const toggleBookmark = (key: string) => {
    const exists = bookmarks.includes(key);
    const next = exists ? bookmarks.filter((b) => b !== key) : [...bookmarks, key];
    if (user) {
      setUser((prev) => (prev ? { ...prev, bookmarks: next } : prev));
      void persistWorkspace({ bookmarks: next });
    } else {
      setGuestBookmarks(next);
      try {
        localStorage.setItem(GUEST_BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const savePlotPreset = (title: string, exprs: string[]) => {
    const item: SavedPlotItem = {
      id: `plot_${Date.now().toString(36)}`,
      title: title.trim() || 'Grafik Matematika',
      exprs: exprs.filter(Boolean).slice(0, 4),
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...savedPlots].slice(0, 30);
    if (user) {
      setUser((prev) => (prev ? { ...prev, savedPlots: next } : prev));
      void persistWorkspace({ savedPlots: next });
    } else {
      setGuestPlots(next);
      try {
        localStorage.setItem(GUEST_PLOTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const deletePlotPreset = (id: string) => {
    const next = savedPlots.filter((p) => p.id !== id);
    if (user) {
      setUser((prev) => (prev ? { ...prev, savedPlots: next } : prev));
      void persistWorkspace({ savedPlots: next });
    } else {
      setGuestPlots(next);
      try {
        localStorage.setItem(GUEST_PLOTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const saveTopicNote = (topicId: string, content: string) => {
    const next = { ...notes };
    if (content.trim()) {
      next[topicId] = content;
    } else {
      delete next[topicId];
    }
    if (user) {
      setUser((prev) => (prev ? { ...prev, notes: next } : prev));
      void persistWorkspace({ notes: next });
    } else {
      setGuestNotes(next);
      try {
        localStorage.setItem(GUEST_NOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const syncProgressToCloud = useCallback(
    (progress: ProgressState) => {
      if (!user) return;
      void persistWorkspace({ progress });
    },
    [user, persistWorkspace]
  );

  const getOwnerHeaders = useCallback(async () => {
    const headers = authHeaders();
    if (auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken();
        if (idToken) headers['X-Firebase-Token'] = idToken;
      } catch {
        // ignore
      }
    }
    return headers;
  }, []);

  const isOwner = Boolean(
    user?.provider === 'firebase' &&
      auth.currentUser?.emailVerified &&
      auth.currentUser?.email?.toLowerCase() === OWNER_EMAIL &&
      user.email.toLowerCase() === OWNER_EMAIL
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isOwner,
        loading,
        bookmarks,
        savedPlots,
        notes,
        login,
        loginWithGoogle,
        requestSignupOtp,
        verifySignupOtp,
        confirmSignupEmailLink,
        loginWithPhone,
        requestPhoneOtp,
        verifyPhoneOtp,
        requestEmailVerifyOtp,
        confirmEmailVerifyOtp,
        logout,
        updateProfile,
        toggleBookmark,
        savePlotPreset,
        deletePlotPreset,
        saveTopicNote,
        syncProgressToCloud,
        getOwnerHeaders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
