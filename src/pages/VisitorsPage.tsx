import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  CreditCard,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  Globe,
  History,
  Lock,
  LogIn,
  LogOut,
  Monitor,
  RefreshCw,
  Save,
  Search,
  Server,
  Settings2,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, writeBatch } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { TOPICS, byId } from '../data/topics';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../lib/auth';
import { getVisitorSessionId } from '../components/VisitorTracker';
import OwnerMonetizationPanel from '../components/OwnerMonetizationPanel';
import OwnerOtpGatewayPanel from '../components/OwnerOtpGatewayPanel';

interface VisitRecord {
  id: string;
  sessionId: string;
  visitorName: string;
  visitorNote: string;
  authUserId: string;
  authEmail: string;
  authRole: string;
  ip: string;
  browser: string;
  os: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
  language: string;
  timezone: string;
  screen: string;
  referrer: string;
  path: string;
  pagesVisited: string[];
  hitCount: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

interface VisitsSummary {
  uniqueVisitors: number;
  totalHits: number;
  activeNow: number;
  topPage: string;
  deviceCounts: Record<string, number>;
  topPages: { page: string; count: number }[];
  daily: { date: string; visitors: number; hits: number }[];
}

interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  emailVerified?: boolean;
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

interface AdminUsersSummary {
  totalUsers: number;
  activeWeek: number;
  totalXp: number;
  topRole: string;
  roleCounts: Record<string, number>;
}

interface AuthEventRecord {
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
  syncedCloud?: boolean;
}

interface AuthEventsSummary {
  totalEvents: number;
  todaySignups: number;
  todayLogins: number;
}

interface CloudUserRecord {
  uid: string;
  fullName: string;
  email: string;
  role: string;
  xp: number;
  visitedCount: number;
  sessionsCompleted: number;
  bookmarksCount: number;
  savedPlotsCount: number;
  notesCount: number;
  signupDevice: string;
  createdAt: string;
  updatedAt: string;
}

interface SeoSettingsPayload {
  activeBaseUrl: string;
  defaultSharedUrl: string;
  googleVerification: string;
  googleHtmlFile: string;
  canonicalBaseUrl: string;
  sitemapUrl: string;
  robotsUrl: string;
  indexedRoutesCount: number;
  topicCount: number;
  questionCount: number;
}

interface SeoProbeResult {
  ok: boolean;
  targetUrl: string;
  checkedAt: string;
  homeStatus: number;
  homeLocation: string;
  authGateDetected: boolean;
  publicAccessible: boolean;
  sitemapStatus: number;
  sitemapOk: boolean;
  googleVerificationConfigured: boolean;
  metaTagMatched: boolean;
  googleHtmlFile: string;
  verificationFileStatus: number | null;
  verificationFileMatched: boolean;
  diagnosis: string;
}

interface InspectedUserDetail {
  source: 'server' | 'cloud';
  id: string;
  name: string;
  email: string;
  role: string;
  xp: number;
  streakCount: number;
  sessionsCompleted: number;
  visitedIds: string[];
  bookmarks: string[];
  savedPlots: { id: string; title: string; exprs: string[]; createdAt: string }[];
  notes: Record<string, string>;
  signupIp?: string;
  signupDevice: string;
  createdAt: string;
  lastActiveAt: string;
}

type ConsoleTab = 'accounts' | 'visitors' | 'manage' | 'monetization';
type FilterTab = 'semua' | 'aktif' | 'akun' | 'bernama' | 'desktop' | 'mobile';
type RoleFilter = 'Semua' | 'Pelajar SMA' | 'Mahasiswa Teknik' | 'Insinyur / Praktisi' | 'Pengajar / Dosen' | 'Umum';

const OWNER_EMAIL = 'ahmadrifai7508@gmail.com';
const ROLE_OPTIONS: Exclude<RoleFilter, 'Semua'>[] = [
  'Pelajar SMA',
  'Mahasiswa Teknik',
  'Insinyur / Praktisi',
  'Pengajar / Dosen',
  'Umum',
];

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec} detik lalu`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatShortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
}

const ALLOWED_FIRESTORE_ROLES = new Set<string>(ROLE_OPTIONS);

function sanitizeFirestoreId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return clean || `id_${Date.now().toString(36)}`;
}

function clampFirestoreRole(role?: string): string {
  if (role && ALLOWED_FIRESTORE_ROLES.has(role)) return role;
  return 'Pelajar SMA';
}

function anonymizeShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Pelajar';
  if (parts.length === 1) return parts[0].slice(0, 40);
  return `${parts[0]} ${parts[1].slice(0, 1).toUpperCase()}.`.slice(0, 40);
}

function isOnline(iso: string): boolean {
  return Date.now() - new Date(iso).getTime() <= 3 * 60 * 1000;
}

export default function VisitorsPage() {
  const { user, isOwner, loading: authLoading, loginWithGoogle, logout, getOwnerHeaders } = useAuth();
  const [activeTab, setActiveTab] = useState<ConsoleTab>('accounts');
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Server SQLite Users & Auth Events State
  const [adminSummary, setAdminSummary] = useState<AdminUsersSummary | null>(null);
  const [serverUsers, setServerUsers] = useState<AdminUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [authEvents, setAuthEvents] = useState<AuthEventRecord[]>([]);
  const [authEventsSummary, setAuthEventsSummary] = useState<AuthEventsSummary | null>(null);
  const [eventsLoading, setEventsLoading] = useState(true);

  const [roleFilter, setRoleFilter] = useState<RoleFilter>('Semua');
  const [userQuery, setUserQuery] = useState('');
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [updatingCloudRoleUid, setUpdatingCloudRoleUid] = useState<string | null>(null);
  const [inspectedUser, setInspectedUser] = useState<InspectedUserDetail | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    source: 'server' | 'cloud';
    id: string;
    name: string;
  } | null>(null);

  // Cloud Firestore Users & Auth Events State (Owner Google Sign-In)
  const [cloudUsers, setCloudUsers] = useState<CloudUserRecord[]>([]);
  const [cloudAuthEvents, setCloudAuthEvents] = useState<AuthEventRecord[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(null);
  const syncedUserIdsRef = React.useRef<Set<string>>(new Set());
  const syncedEventIdsRef = React.useRef<Set<string>>(new Set());

  // Visitor Logs State
  const [summary, setSummary] = useState<VisitsSummary | null>(null);
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // System Health & SEO Settings State
  const [healthInfo, setHealthInfo] = useState<{
    ok: boolean;
    questions: number;
    topics?: number;
    storage?: string;
    baseUrl?: string;
  } | null>(null);
  const [seoData, setSeoData] = useState<SeoSettingsPayload | null>(null);
  const [googleVerificationInput, setGoogleVerificationInput] = useState('');
  const [googleHtmlFileInput, setGoogleHtmlFileInput] = useState('');
  const [canonicalBaseUrlInput, setCanonicalBaseUrlInput] = useState('');
  const [seoSaving, setSeoSaving] = useState(false);
  const [seoMessage, setSeoMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [seoProbe, setSeoProbe] = useState<SeoProbeResult | null>(null);
  const [seoProbing, setSeoProbing] = useState(false);
  const [probeUrlInput, setProbeUrlInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [filter, setFilter] = useState<FilterTab>('semua');
  const [query, setQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  const mySessionId = useMemo(() => getVisitorSessionId(), []);
  const [guestName, setGuestName] = useState('');
  const [guestNote, setGuestNote] = useState('');
  const [savingId, setSavingId] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const isOwnerFirebase =
    Boolean(auth.currentUser?.emailVerified) &&
    auth.currentUser?.email?.toLowerCase() === OWNER_EMAIL;

  const downloadProtectedFile = async (endpoint: string, fallbackName: string, key: string) => {
    setDownloadingKey(key);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch(endpoint, { headers });
      if (!resp.ok) throw new Error('Gagal mengunduh file database.');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fallbackName;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingKey(null);
    }
  };

  const loadServerUsers = useCallback(
    async (silent = false) => {
      if (!isOwner) {
        setUsersLoading(false);
        setEventsLoading(false);
        return;
      }
      if (!silent) {
        setUsersLoading(true);
        setEventsLoading(true);
      }
      setUsersError(null);
      try {
        const headers = await getOwnerHeaders();
        const [usersResp, eventsResp] = await Promise.all([
          fetch('/api/admin/users', { headers }),
          fetch('/api/admin/auth-events', { headers }),
        ]);
        if (!usersResp.ok) {
          const errData = await usersResp.json().catch(() => ({}));
          throw new Error(errData.error || 'Gagal memuat database akun server.');
        }
        const uData = await usersResp.json();
        setAdminSummary(uData.summary);
        setServerUsers(uData.users || []);

        if (eventsResp.ok) {
          const eData = await eventsResp.json();
          setAuthEventsSummary(eData.summary);
          setAuthEvents(eData.events || []);
        }
      } catch (e) {
        setUsersError(e instanceof Error ? e.message : 'Gagal memuat data akun.');
      } finally {
        setUsersLoading(false);
        setEventsLoading(false);
      }
    },
    [getOwnerHeaders, isOwner]
  );

  const loadCloudUsers = useCallback(async () => {
    if (!isOwnerFirebase) {
      setCloudUsers([]);
      setCloudAuthEvents([]);
      return;
    }
    setCloudLoading(true);
    setCloudError(null);
    try {
      let snap;
      let eventsSnap;
      try {
        [snap, eventsSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'auth_events')).catch(() => null),
        ]);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
      const rows = await Promise.all(
        snap.docs.map(async (d) => {
          const data = d.data();
          let priv: Record<string, unknown> = {};
          try {
            const privSnap = await getDoc(doc(db, 'users', d.id, 'private', 'info'));
            if (privSnap.exists()) priv = privSnap.data();
          } catch {
            // fallback if private doc missing
          }
          const created = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
          const updated = data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : created;
          return {
            uid: d.id,
            fullName: String(priv.fullName || data.displayName || 'Pengguna'),
            email: String(priv.email || '—'),
            role: String(data.role || 'Pelajar SMA'),
            xp: Number(data.xp) || 0,
            visitedCount: Number(data.visitedCount) || 0,
            sessionsCompleted: Number(data.sessionsCompleted) || 0,
            bookmarksCount: Number(data.bookmarksCount) || 0,
            savedPlotsCount: Number(data.savedPlotsCount) || 0,
            notesCount: Number(data.notesCount) || 0,
            signupDevice: String(priv.signupDevice || 'Web'),
            createdAt: created,
            updatedAt: updated,
          } satisfies CloudUserRecord;
        })
      );
      rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      setCloudUsers(rows);

      if (eventsSnap) {
        const evtRows: AuthEventRecord[] = eventsSnap.docs.map((d) => {
          const data = d.data();
          const createdIso =
            typeof data.occurredAt === 'string' && data.occurredAt
              ? data.occurredAt
              : data.createdAt?.toDate
                ? data.createdAt.toDate().toISOString()
                : new Date().toISOString();
          return {
            id: d.id,
            userId: String(data.uid || ''),
            name: String(data.name || 'Pengguna'),
            email: String(data.contact || '—'),
            role: String(data.role || 'Pelajar SMA'),
            provider:
              data.provider === 'google'
                ? 'google'
                : data.provider === 'phone'
                  ? 'phone'
                  : 'email',
            eventType: data.eventType === 'signup' ? 'signup' : 'login',
            ip: '',
            device: String(data.device || 'Web Browser'),
            createdAt: createdIso,
            syncedCloud: true,
          };
        });
        evtRows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setCloudAuthEvents(evtRows);
      }
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Gagal memuat Cloud Firestore.');
    } finally {
      setCloudLoading(false);
    }
  }, [isOwnerFirebase]);

  const loadVisitsData = useCallback(
    async (silent = false) => {
      if (!isOwner) {
        setLoading(false);
        return;
      }
      if (!silent) setLoading(true);
      setError(null);
      try {
        const headers = await getOwnerHeaders();
        const resp = await fetch('/api/visits', { headers });
        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData.error || 'Gagal memuat log pengunjung.');
        }
        const data = await resp.json();
        setSummary(data.summary);
        setVisits(data.visits || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Terjadi kesalahan memuat data.');
      } finally {
        setLoading(false);
      }
    },
    [getOwnerHeaders, isOwner]
  );

  const loadSeoSettings = useCallback(async () => {
    if (!isOwner) return;
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/seo', { headers });
      if (!resp.ok) return;
      const data = (await resp.json()) as SeoSettingsPayload;
      setSeoData(data);
      setGoogleVerificationInput(data.googleVerification || '');
      setGoogleHtmlFileInput(data.googleHtmlFile || '');
      setCanonicalBaseUrlInput(data.canonicalBaseUrl || '');
      setProbeUrlInput((prev) => prev || data.canonicalBaseUrl || data.defaultSharedUrl);
    } catch {
      // ignore
    }
  }, [getOwnerHeaders, isOwner]);

  const runSeoProbe = useCallback(
    async (overrideUrl?: string) => {
      if (!isOwner) return;
      setSeoProbing(true);
      try {
        const headers = await getOwnerHeaders();
        const target = (overrideUrl ?? probeUrlInput).trim();
        const qs = target ? `?url=${encodeURIComponent(target)}` : '';
        const resp = await fetch(`/api/admin/seo/probe${qs}`, { headers });
        if (resp.ok) {
          const data = (await resp.json()) as SeoProbeResult;
          setSeoProbe(data);
        }
      } finally {
        setSeoProbing(false);
      }
    },
    [getOwnerHeaders, isOwner, probeUrlInput]
  );

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealthInfo(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isOwner) return;
    void loadServerUsers(false);
    void loadVisitsData(false);
    void loadSeoSettings();
  }, [isOwner, loadServerUsers, loadVisitsData, loadSeoSettings]);

  useEffect(() => {
    if (isOwner && activeTab === 'manage' && !seoProbe && !seoProbing) {
      void runSeoProbe();
    }
  }, [isOwner, activeTab, seoProbe, seoProbing, runSeoProbe]);

  useEffect(() => {
    void loadCloudUsers();
  }, [loadCloudUsers, user]);

  // Automatically mirror server SQLite users (Email OTP / Phone WhatsApp) & auth_events into Cloud Firestore
  useEffect(() => {
    if (!isOwnerFirebase || usersLoading || cloudLoading || cloudSyncing) return;

    const existingCloudUids = new Set(cloudUsers.map((c) => c.uid));
    const missingUsers = serverUsers.filter((u) => {
      const uid = sanitizeFirestoreId(u.id);
      return !existingCloudUids.has(uid) && !syncedUserIdsRef.current.has(uid);
    });

    const existingCloudEventIds = new Set(cloudAuthEvents.map((e) => e.id));
    const missingEvents = authEvents.filter((ev) => {
      const eid = sanitizeFirestoreId(ev.id);
      return !existingCloudEventIds.has(eid) && !syncedEventIdsRef.current.has(eid);
    });

    if (missingUsers.length === 0 && missingEvents.length === 0) return;

    let cancelled = false;
    (async () => {
      setCloudSyncing(true);
      let didWrite = false;
      try {
        const headers = await getOwnerHeaders();
        for (const u of missingUsers.slice(0, 15)) {
          if (cancelled) break;
          const uid = sanitizeFirestoreId(u.id);
          syncedUserIdsRef.current.add(uid);
          try {
            let fullProgress: {
              xp: number;
              streak: { count: number; lastDay: string | null };
              visited: Record<string, boolean>;
              topics: Record<string, { answered: number; right: number }>;
              sessionsCompleted: number;
            } = {
              xp: Math.min(1000000, Math.max(0, Math.round(Number(u.xp) || 0))),
              streak: { count: 0, lastDay: null },
              visited: {},
              topics: {},
              sessionsCompleted: Math.min(100000, Math.max(0, Math.round(Number(u.sessionsCompleted) || 0))),
            };
            let fullBookmarks: string[] = [];
            let fullPlots: { id: string; title: string; exprs: string[]; createdAt: string }[] = [];
            let fullNotes: Record<string, string> = {};

            const detailResp = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}`, { headers }).catch(
              () => null
            );
            if (detailResp?.ok) {
              const dJson = await detailResp.json().catch(() => null);
              const full = dJson?.user;
              if (full) {
                const rawProg = full.progress || {};
                const visited: Record<string, boolean> = {};
                if (rawProg.visited && typeof rawProg.visited === 'object') {
                  for (const [k, v] of Object.entries(rawProg.visited).slice(0, 100)) {
                    if (v) visited[String(k).slice(0, 40)] = true;
                  }
                }
                const topics: Record<string, { answered: number; right: number }> = {};
                if (rawProg.topics && typeof rawProg.topics === 'object') {
                  for (const [k, v] of Object.entries(rawProg.topics).slice(0, 100)) {
                    if (v && typeof v === 'object') {
                      const tv = v as { answered?: number; right?: number };
                      topics[String(k).slice(0, 40)] = {
                        answered: Math.max(0, Number(tv.answered) || 0),
                        right: Math.max(0, Number(tv.right) || 0),
                      };
                    }
                  }
                }
                fullProgress = {
                  xp: Math.min(1000000, Math.max(0, Math.round(Number(rawProg.xp) || 0))),
                  streak: {
                    count: Math.min(36500, Math.max(0, Math.round(Number(rawProg.streak?.count) || 0))),
                    lastDay:
                      typeof rawProg.streak?.lastDay === 'string'
                        ? rawProg.streak.lastDay.slice(0, 20)
                        : null,
                  },
                  visited,
                  topics,
                  sessionsCompleted: Math.min(
                    100000,
                    Math.max(0, Math.round(Number(rawProg.sessionsCompleted) || 0))
                  ),
                };
                if (Array.isArray(full.bookmarks)) {
                  fullBookmarks = full.bookmarks
                    .filter((b: unknown): b is string => typeof b === 'string' && b.trim().length > 0)
                    .slice(0, 120)
                    .map((b: string) => b.slice(0, 80));
                }
                if (Array.isArray(full.savedPlots)) {
                  fullPlots = full.savedPlots
                    .filter((p: unknown): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
                    .slice(0, 30)
                    .map((p: Record<string, unknown>) => ({
                      id: String(p.id || `plot_${Date.now()}`).slice(0, 40),
                      title: String(p.title || 'Grafik Matematika').trim().slice(0, 60) || 'Grafik Matematika',
                      exprs: Array.isArray(p.exprs)
                        ? p.exprs.filter((e): e is string => typeof e === 'string').slice(0, 4).map((e) => e.slice(0, 80))
                        : [],
                      createdAt: typeof p.createdAt === 'string' ? p.createdAt.slice(0, 40) : new Date().toISOString(),
                    }));
                }
                if (full.notes && typeof full.notes === 'object') {
                  for (const [k, v] of Object.entries(full.notes).slice(0, 50)) {
                    if (typeof v === 'string' && v.trim()) {
                      fullNotes[String(k).slice(0, 40)] = v.slice(0, 2000);
                    }
                  }
                }
              }
            }

            const rawName = (u.name || '').trim().slice(0, 60);
            const safeName = rawName.length >= 2 ? rawName : 'Pelajar Studio';
            const safeRole = clampFirestoreRole(u.role);
            const rawContact = (u.email || u.phone || 'user@mathripay.app').trim().slice(0, 120);
            const safeContact = rawContact.length >= 3 ? rawContact : 'user@mathripay.app';
            const safeDevice = (u.signupDevice || 'Web Browser').trim().slice(0, 80);
            const visitedCount = Math.min(
              100,
              Math.max(0, Object.keys(fullProgress.visited).length || Math.round(Number(u.visitedCount) || 0))
            );
            const streakCount = Math.min(36500, Math.max(0, fullProgress.streak.count));

            const batch = writeBatch(db);
            batch.set(doc(db, 'users', uid), {
              uid,
              displayName: safeName,
              role: safeRole,
              xp: fullProgress.xp,
              visitedCount,
              sessionsCompleted: fullProgress.sessionsCompleted,
              streakCount,
              bookmarksCount: fullBookmarks.length,
              savedPlotsCount: fullPlots.length,
              notesCount: Object.keys(fullNotes).length,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'users', uid, 'private', 'info'), {
              uid,
              fullName: safeName,
              email: safeContact,
              signupDevice: safeDevice,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'users', uid, 'workspace', 'data'), {
              uid,
              progress: fullProgress,
              bookmarks: fullBookmarks,
              savedPlots: fullPlots,
              notes: fullNotes,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            batch.set(doc(db, 'leaderboard', uid), {
              uid,
              displayName: anonymizeShortName(safeName),
              role: safeRole,
              xp: fullProgress.xp,
              visitedCount,
              streakCount,
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            didWrite = true;
          } catch {
            // keep remaining users syncing even if one fails
          }
        }

        const evtBatch = writeBatch(db);
        let evtBatchCount = 0;
        for (const ev of missingEvents.slice(0, 50)) {
          const eid = sanitizeFirestoreId(ev.id);
          syncedEventIdsRef.current.add(eid);
          const safeUid = sanitizeFirestoreId(ev.userId || 'user');
          const safeName = (ev.name || 'Pengguna').trim().slice(0, 60) || 'Pengguna';
          const safeContact = (ev.email || '—').trim().slice(0, 120) || '—';
          const safeRole = clampFirestoreRole(ev.role);
          const safeProvider =
            ev.provider === 'google' ? 'google' : ev.provider === 'phone' ? 'phone' : 'email';
          const safeEventType = ev.eventType === 'signup' ? 'signup' : 'login';
          const safeDevice = (ev.device || 'Web Browser').trim().slice(0, 80);
          const safeOccurred = (ev.createdAt || new Date().toISOString()).slice(0, 40);

          evtBatch.set(doc(db, 'auth_events', eid), {
            id: eid,
            uid: safeUid,
            name: safeName,
            contact: safeContact,
            role: safeRole,
            provider: safeProvider,
            eventType: safeEventType,
            device: safeDevice,
            occurredAt: safeOccurred,
            createdAt: serverTimestamp(),
          });
          evtBatchCount += 1;
        }
        if (evtBatchCount > 0 && !cancelled) {
          try {
            await evtBatch.commit();
            didWrite = true;
          } catch {
            // non-fatal
          }
        }

        if (!cancelled && didWrite) {
          setLastCloudSyncAt(new Date().toISOString());
          await loadCloudUsers();
        } else if (!cancelled && missingUsers.length === 0 && missingEvents.length === 0) {
          setLastCloudSyncAt(new Date().toISOString());
        }
      } finally {
        if (!cancelled) setCloudSyncing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isOwnerFirebase,
    usersLoading,
    cloudLoading,
    cloudSyncing,
    serverUsers,
    cloudUsers,
    authEvents,
    cloudAuthEvents,
    getOwnerHeaders,
    loadCloudUsers,
  ]);

  useEffect(() => {
    if (!autoRefresh || !isOwner) return;
    const timer = setInterval(() => {
      if (activeTab === 'visitors') {
        void loadVisitsData(true);
      } else if (activeTab === 'accounts') {
        void loadServerUsers(true);
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [autoRefresh, activeTab, isOwner, loadVisitsData, loadServerUsers]);

  const handleUpdateServerUserRole = async (userId: string, nextRole: string) => {
    setUpdatingRoleId(userId);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      if (resp.ok) {
        setServerUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
      }
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleUpdateCloudUserRole = async (uid: string, nextRole: string) => {
    setUpdatingCloudRoleUid(uid);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      const lbRef = doc(db, 'leaderboard', uid);
      const lbSnap = await getDoc(lbRef).catch(() => null);
      if (lbSnap?.exists()) {
        batch.update(lbRef, {
          role: nextRole,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setCloudUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role: nextRole } : u)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    } finally {
      setUpdatingCloudRoleUid(null);
    }
  };

  const handleInspectServerUser = async (u: AdminUserRecord) => {
    setInspectError(null);
    setInspectLoading(true);
    setInspectedUser({
      source: 'server',
      id: u.id,
      name: u.name,
      email: u.email || u.phone || '—',
      role: u.role,
      xp: u.xp,
      streakCount: 0,
      sessionsCompleted: u.sessionsCompleted,
      visitedIds: [],
      bookmarks: [],
      savedPlots: [],
      notes: {},
      signupIp: u.signupIp,
      signupDevice: u.signupDevice,
      createdAt: u.createdAt,
      lastActiveAt: u.lastLoginAt,
    });
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}`, { headers });
      if (!resp.ok) {
        throw new Error('Gagal memuat detail akun server.');
      }
      const data = await resp.json();
      const full = data.user;
      setInspectedUser({
        source: 'server',
        id: full.id,
        name: full.name,
        email: full.email || full.phone || '—',
        role: full.role,
        xp: Number(full.progress?.xp) || 0,
        streakCount: Number(full.progress?.streak?.count) || 0,
        sessionsCompleted: Number(full.progress?.sessionsCompleted) || 0,
        visitedIds: Object.keys(full.progress?.visited || {}),
        bookmarks: Array.isArray(full.bookmarks) ? full.bookmarks : [],
        savedPlots: Array.isArray(full.savedPlots) ? full.savedPlots : [],
        notes: full.notes && typeof full.notes === 'object' ? full.notes : {},
        signupIp: full.signupIp,
        signupDevice: full.signupDevice || 'Web',
        createdAt: full.createdAt,
        lastActiveAt: full.lastLoginAt,
      });
    } catch (err) {
      setInspectError(err instanceof Error ? err.message : 'Gagal memuat detail.');
    } finally {
      setInspectLoading(false);
    }
  };

  const handleInspectCloudUser = async (u: CloudUserRecord) => {
    setInspectError(null);
    setInspectLoading(true);
    setInspectedUser({
      source: 'cloud',
      id: u.uid,
      name: u.fullName,
      email: u.email,
      role: u.role,
      xp: u.xp,
      streakCount: 0,
      sessionsCompleted: u.sessionsCompleted,
      visitedIds: [],
      bookmarks: [],
      savedPlots: [],
      notes: {},
      signupDevice: u.signupDevice,
      createdAt: u.createdAt,
      lastActiveAt: u.updatedAt,
    });
    try {
      const wsSnap = await getDoc(doc(db, 'users', u.uid, 'workspace', 'data'));
      if (wsSnap.exists()) {
        const ws = wsSnap.data();
        setInspectedUser((prev) =>
          prev
            ? {
                ...prev,
                xp: Number(ws.progress?.xp) ?? prev.xp,
                streakCount: Number(ws.progress?.streak?.count) || 0,
                sessionsCompleted: Number(ws.progress?.sessionsCompleted) ?? prev.sessionsCompleted,
                visitedIds: Object.keys(ws.progress?.visited || {}),
                bookmarks: Array.isArray(ws.bookmarks) ? ws.bookmarks : [],
                savedPlots: Array.isArray(ws.savedPlots) ? ws.savedPlots : [],
                notes: ws.notes && typeof ws.notes === 'object' ? ws.notes : {},
              }
            : null
        );
      }
    } catch (err) {
      setInspectError(err instanceof Error ? err.message : 'Gagal membaca workspace Cloud Firestore.');
    } finally {
      setInspectLoading(false);
    }
  };

  const handleSaveSeoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeoSaving(true);
    setSeoMessage(null);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleVerification: googleVerificationInput,
          googleHtmlFile: googleHtmlFileInput,
          canonicalBaseUrl: canonicalBaseUrlInput,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setSeoMessage({ ok: false, text: data.error || 'Gagal menyimpan pengaturan SEO.' });
        return;
      }
      setSeoData(data);
      setGoogleVerificationInput(data.googleVerification || '');
      setGoogleHtmlFileInput(data.googleHtmlFile || '');
      setCanonicalBaseUrlInput(data.canonicalBaseUrl || '');
      setSeoMessage({
        ok: true,
        text: 'Pengaturan verifikasi & SEO Google berhasil disimpan dan langsung aktif di server!',
      });
    } catch (err) {
      setSeoMessage({
        ok: false,
        text: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan.',
      });
    } finally {
      setSeoSaving(false);
    }
  };

  const handleCopyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore clipboard fallback
    }
  };

  const handleConfirmDeleteAccount = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.source === 'server') {
      const headers = await getOwnerHeaders();
      await fetch(`/api/admin/users/${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
        headers,
      });
      setDeleteTarget(null);
      await loadServerUsers(false);
      return;
    }

    const uid = deleteTarget.id;
    try {
      await Promise.all([
        deleteDoc(doc(db, 'users', uid, 'private', 'info')).catch(() => {}),
        deleteDoc(doc(db, 'users', uid, 'workspace', 'data')).catch(() => {}),
        deleteDoc(doc(db, 'leaderboard', uid)).catch(() => {}),
      ]);
      await deleteDoc(doc(db, 'users', uid));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
    }
    setDeleteTarget(null);
    await loadCloudUsers();
  };

  const handleIdentify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSavingId(true);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/visits/identify', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: mySessionId,
          visitorName: guestName.trim(),
          visitorNote: guestNote.trim(),
        }),
      });
      if (resp.ok) {
        setSavedBanner(true);
        setTimeout(() => setSavedBanner(false), 2500);
        await loadVisitsData(true);
      }
    } finally {
      setSavingId(false);
    }
  };

  const handleClear = async () => {
    const headers = await getOwnerHeaders();
    await fetch('/api/visits', { method: 'DELETE', headers });
    setConfirmClear(false);
    await loadVisitsData(false);
  };

  const filteredServerUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return serverUsers.filter((u) => {
      if (roleFilter !== 'Semua' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.signupIp.toLowerCase().includes(q) ||
        u.signupDevice.toLowerCase().includes(q)
      );
    });
  }, [serverUsers, roleFilter, userQuery]);

  const filteredCloudUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return cloudUsers.filter((u) => {
      if (roleFilter !== 'Semua' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.signupDevice.toLowerCase().includes(q)
      );
    });
  }, [cloudUsers, roleFilter, userQuery]);

  const mergedAuthEvents = useMemo(() => {
    const byIdMap = new Map<string, AuthEventRecord>();
    for (const ev of cloudAuthEvents) {
      byIdMap.set(ev.id, ev);
    }
    for (const ev of authEvents) {
      const safeId = sanitizeFirestoreId(ev.id);
      const existing = byIdMap.get(safeId);
      if (existing) {
        byIdMap.set(safeId, {
          ...existing,
          ip: ev.ip || existing.ip,
          syncedCloud: true,
        });
      } else {
        byIdMap.set(safeId, ev);
      }
    }
    return Array.from(byIdMap.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [authEvents, cloudAuthEvents]);

  const mergedEventsSummary = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return {
      totalEvents: mergedAuthEvents.length,
      todaySignups: mergedAuthEvents.filter(
        (e) => e.eventType === 'signup' && e.createdAt.startsWith(todayStr)
      ).length,
      todayLogins: mergedAuthEvents.filter(
        (e) => e.eventType === 'login' && e.createdAt.startsWith(todayStr)
      ).length,
    };
  }, [mergedAuthEvents]);

  const filteredAuthEvents = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return mergedAuthEvents.filter((e) => {
      if (roleFilter !== 'Semua' && e.role !== roleFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.provider.toLowerCase().includes(q) ||
        e.eventType.toLowerCase().includes(q) ||
        e.ip.toLowerCase().includes(q)
      );
    });
  }, [mergedAuthEvents, roleFilter, userQuery]);

  const filteredVisits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visits.filter((v) => {
      if (filter === 'aktif' && !isOnline(v.lastSeenAt)) return false;
      if (filter === 'akun' && !v.authEmail) return false;
      if (filter === 'bernama' && !v.visitorName && !v.authEmail) return false;
      if (filter === 'desktop' && v.device !== 'Desktop') return false;
      if (filter === 'mobile' && v.device === 'Desktop') return false;
      if (!q) return true;
      return (
        v.visitorName.toLowerCase().includes(q) ||
        v.authEmail.toLowerCase().includes(q) ||
        v.authRole.toLowerCase().includes(q) ||
        v.visitorNote.toLowerCase().includes(q) ||
        v.ip.toLowerCase().includes(q) ||
        v.browser.toLowerCase().includes(q) ||
        v.os.toLowerCase().includes(q) ||
        v.timezone.toLowerCase().includes(q) ||
        v.pagesVisited.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [visits, filter, query]);

  const maxDailyHits = useMemo(() => {
    if (!summary?.daily.length) return 4;
    return Math.max(4, ...summary.daily.map((d) => d.hits));
  }, [summary]);

  const DeviceIcon = ({ device }: { device: VisitRecord['device'] }) => {
    if (device === 'Mobile') return <Smartphone size={14} className="text-[var(--muted)]" />;
    if (device === 'Tablet') return <Tablet size={14} className="text-[var(--muted)]" />;
    return <Monitor size={14} className="text-[var(--muted)]" />;
  };

  if (authLoading) {
    return (
      <div className="py-14 space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
        <div className="h-44 animate-pulse rounded-xl bg-[var(--surface-subtle)]" />
      </div>
    );
  }

  // Owner Security Gate — never disclose owner Gmail address or password login
  if (!isOwner) {
    return (
      <div className="min-w-0 py-10 lg:py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Lock size={22} />
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Area Privat
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                Akses Terbatas Pengelola
              </h1>
              <p className="text-sm leading-relaxed text-[var(--muted)]">
                Halaman ini hanya dapat dibuka oleh pemilik situs melalui verifikasi akun Google resmi.
              </p>
            </div>
          </div>

          {user && (
            <div className="rounded-xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-4 py-3 text-xs leading-relaxed text-[var(--ink)]">
              Akun yang sedang aktif saat ini tidak memiliki izin pengelola.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-testid="owner-google-login"
              onClick={() => void loginWithGoogle()}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90 whitespace-nowrap"
            >
              <LogIn size={15} />
              Verifikasi via Google
            </button>
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const firestoreConsoleUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data`;
  const firebaseAuthConsoleUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/users`;

  return (
    <div className="min-w-0 py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* Executive Header */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                <ShieldCheck size={14} className="shrink-0" />
                Konsol Privat Pemilik
              </span>
              {user?.email && (
                <span className="break-all font-mono text-[11px] sm:text-xs font-medium text-[var(--success)]">
                  {user.email}
                </span>
              )}
            </div>
            <h1 className="font-display text-xl font-extrabold leading-tight text-[var(--ink)] sm:text-3xl">
              Manajemen Web, Pengguna &amp; SEO
            </h1>
            <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
              Kendali terpusat akun Cloud Firestore dan server SQLite, riwayat login, trafik pengunjung, serta diagnostik Google Search Console.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto lg:justify-end">
            <button
              type="button"
              onClick={() => setAutoRefresh((a) => !a)}
              title={autoRefresh ? 'Auto-Sync Aktif' : 'Auto-Sync Nonaktif'}
              className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                autoRefresh
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Activity size={13} className="shrink-0" />
              <span>Auto-Sync</span>
              <span className="hidden sm:inline">{autoRefresh ? 'Aktif' : 'Nonaktif'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void loadServerUsers(false);
                void loadCloudUsers();
                void loadVisitsData(false);
              }}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] whitespace-nowrap"
            >
              <RefreshCw size={13} className="shrink-0" />
              Segarkan
            </button>

            <button
              type="button"
              data-testid="owner-console-logout"
              onClick={() => setConfirmLogout(true)}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger)]/15 whitespace-nowrap"
            >
              <LogOut size={13} className="shrink-0" />
              Keluar
            </button>
          </div>
        </div>
      </div>

      {/* Console Tab Switcher */}
      <div className="grid w-full grid-cols-2 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1.5 md:grid-cols-4">
        <button
          type="button"
          data-testid="console-tab-accounts"
          onClick={() => setActiveTab('accounts')}
          className={`min-w-0 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-all ${
            activeTab === 'accounts'
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Database size={14} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate">
            Pengguna ({(adminSummary?.totalUsers ?? 0) + cloudUsers.length})
          </span>
        </button>
        <button
          type="button"
          data-testid="console-tab-visitors"
          onClick={() => setActiveTab('visitors')}
          className={`min-w-0 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-all ${
            activeTab === 'visitors'
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Globe size={14} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate">Pengunjung ({summary?.uniqueVisitors ?? 0})</span>
        </button>
        <button
          type="button"
          data-testid="console-tab-manage"
          onClick={() => setActiveTab('manage')}
          className={`min-w-0 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-all ${
            activeTab === 'manage'
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <Settings2 size={14} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate sm:hidden">Web &amp; SEO</span>
          <span className="hidden truncate sm:inline">Kelola Web &amp; SEO</span>
        </button>
        <button
          type="button"
          data-testid="console-tab-monetization"
          onClick={() => setActiveTab('monetization')}
          className={`min-w-0 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-all ${
            activeTab === 'monetization'
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm ring-1 ring-[var(--border)]'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
        >
          <CreditCard size={14} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate sm:hidden">Monetisasi</span>
          <span className="hidden truncate sm:inline">Pembayaran &amp; Iklan</span>
        </button>
      </div>

      {activeTab === 'accounts' ? (
        <div className="min-w-0 space-y-6">
          {/* Combined KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Akun Server</span>
                <Database size={14} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-1.5 font-display text-xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                {adminSummary ? adminSummary.totalUsers : '—'}
              </div>
              <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)]">SQLite email &amp; sandi</div>
            </div>

            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Akun Cloud</span>
                <Cloud size={14} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-1.5 font-display text-xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                {isOwnerFirebase ? cloudUsers.length : '🔒'}
              </div>
              <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)]">
                {isOwnerFirebase ? 'Firestore aktif' : 'Masuk Google pemilik'}
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Aktivitas Hari Ini</span>
                <History size={14} className="shrink-0 text-[var(--success)]" />
              </div>
              <div className="mt-1.5 font-display text-xl sm:text-3xl font-bold text-[var(--success)] tabular-nums">
                {`${mergedEventsSummary.todaySignups} / ${mergedEventsSummary.todayLogins}`}
              </div>
              <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)]">{mergedEventsSummary.totalEvents} total aktivitas</div>
            </div>

            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">XP Komunitas</span>
                <Users size={14} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-1.5 truncate font-display text-xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                {((adminSummary?.totalXp ?? 0) + cloudUsers.reduce((s, u) => s + u.xp, 0)).toLocaleString('id-ID')}
              </div>
              <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)]">Aktif 7 hari: {adminSummary?.activeWeek ?? 0} akun</div>
            </div>
          </div>

          {/* Search & Role Filter + Exports */}
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              {(['Semua', ...ROLE_OPTIONS] as RoleFilter[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    roleFilter === r
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="search"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Cari nama, email, IP, perangkat..."
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={downloadingKey === 'users-csv'}
                onClick={() =>
                  void downloadProtectedFile(
                    '/api/admin/users/export.csv',
                    'mathripay-akun-terdaftar.csv',
                    'users-csv'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 whitespace-nowrap disabled:opacity-60"
              >
                <Download size={14} />
                Ekspor Akun CSV
              </button>
            </div>
          </div>

          {/* Auth Events Feed (Real-time Signups & Logins) */}
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <History size={18} className="text-[var(--accent)]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--ink)]">
                    Riwayat Pendaftaran &amp; Login Terbaru
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Setiap pengguna yang mendaftar atau masuk lewat Email, WhatsApp/HP, maupun Google Firebase langsung tercatat &amp; tersinkron ke Cloud Firestore.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={downloadingKey === 'events-csv'}
                onClick={() =>
                  void downloadProtectedFile(
                    '/api/admin/auth-events/export.csv',
                    'mathripay-aktivitas-login-daftar.csv',
                    'events-csv'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] whitespace-nowrap"
              >
                <Download size={13} />
                Unduh Log Login CSV
              </button>
            </div>

            {eventsLoading ? (
              <div className="space-y-2 p-6">
                {[1, 2].map((n) => (
                  <div key={n} className="h-9 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
                ))}
              </div>
            ) : filteredAuthEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--muted)]">
                Belum ada riwayat daftar atau login yang tercatat pada sesi server ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      <th className="px-5 py-3">Waktu</th>
                      <th className="px-4 py-3">Aksi</th>
                      <th className="px-4 py-3">Pengguna &amp; Email</th>
                      <th className="px-4 py-3">Metode</th>
                      <th className="px-4 py-3">Peran</th>
                      <th className="px-5 py-3">IP &amp; Perangkat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredAuthEvents.slice(0, 25).map((ev) => (
                      <tr key={ev.id} className="hover:bg-[var(--surface-subtle)]/40">
                        <td className="px-5 py-3 font-mono text-[11px] text-[var(--muted)] tabular-nums whitespace-nowrap">
                          {formatDateTime(ev.createdAt)}
                        </td>
                        <td className="px-4 py-3 font-semibold whitespace-nowrap">
                          <span
                            className={
                              ev.eventType === 'signup' ? 'text-[var(--success)]' : 'text-[var(--accent)]'
                            }
                          >
                            {ev.eventType === 'signup' ? 'Daftar Baru' : 'Login Masuk'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[var(--ink)]">{ev.name}</div>
                          <div className="font-mono text-[11px] text-[var(--muted)]">{ev.email}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-[var(--ink)] whitespace-nowrap">
                          {ev.provider === 'google'
                            ? 'Google Firebase'
                            : ev.provider === 'phone'
                              ? 'WhatsApp / HP'
                              : 'Email & Sandi'}
                        </td>
                        <td className="px-4 py-3 text-[var(--muted)] whitespace-nowrap">{ev.role}</td>
                        <td className="px-5 py-3 text-[11px] text-[var(--muted)]">
                          <div className="font-mono text-[var(--ink)]">
                            {ev.ip || (ev.syncedCloud ? 'Cloud Firestore' : '—')}
                          </div>
                          <div>{ev.device || 'Web Browser'}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Cloud Firestore Users Section */}
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Cloud size={18} className="text-[var(--accent)]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--ink)]">
                    Database Cloud Firestore (Seluruh Akun Tersinkron)
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Tersimpan permanen di akun Firebase Anda ({OWNER_EMAIL}) — mencakup pendaftar Google, Email, dan WhatsApp/HP.
                  </p>
                </div>
              </div>
              {isOwnerFirebase && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--success)]">
                  <ShieldCheck size={14} />
                  {cloudSyncing
                    ? 'Menyinkronkan ke Cloud...'
                    : lastCloudSyncAt
                      ? 'Tersinkron ke Cloud Firestore'
                      : 'Firestore Pemilik Aktif'}
                </span>
              )}
            </div>

            {!isOwnerFirebase ? (
              <div className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div className="text-xs leading-relaxed text-[var(--muted)]">
                  Untuk membaca daftar akun yang tersimpan di Cloud Firestore, autentikasikan sesi Google Anda (<span className="font-mono text-[var(--ink)]">{OWNER_EMAIL}</span>).
                </div>
                <button
                  type="button"
                  onClick={() => void loginWithGoogle()}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 whitespace-nowrap"
                >
                  <LogIn size={14} />
                  Hubungkan Google Firebase
                </button>
              </div>
            ) : cloudError ? (
              <div className="p-5 text-xs text-[var(--danger)]">{cloudError}</div>
            ) : cloudLoading ? (
              <div className="space-y-3 p-6">
                {[1, 2].map((n) => (
                  <div key={n} className="h-10 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
                ))}
              </div>
            ) : filteredCloudUsers.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--muted)]">
                Belum ada akun Google Firebase yang tercatat sesuai filter saat ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      <th className="px-5 py-3">Pengguna &amp; Email</th>
                      <th className="px-4 py-3">Peran</th>
                      <th className="px-4 py-3">Progres &amp; XP</th>
                      <th className="px-4 py-3">Workspace Tersimpan</th>
                      <th className="px-4 py-3">Perangkat</th>
                      <th className="px-4 py-3">Daftar &amp; Aktif</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredCloudUsers.map((u) => (
                      <tr key={u.uid} className="hover:bg-[var(--surface-subtle)]/40">
                        <td className="px-5 py-3.5 align-top">
                          <div className="font-semibold text-[var(--ink)]">{u.fullName}</div>
                          <div className="font-mono text-[11px] text-[var(--muted)]">{u.email}</div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <select
                            aria-label={`Ubah peran cloud ${u.fullName}`}
                            value={u.role}
                            disabled={updatingCloudRoleUid === u.uid}
                            onChange={(e) => void handleUpdateCloudUserRole(u.uid, e.target.value)}
                            className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-50"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 align-top font-mono tabular-nums">
                          <div className="font-semibold text-[var(--accent)]">{u.xp} XP</div>
                          <div className="text-[11px] text-[var(--muted)]">
                            {u.visitedCount}/{TOPICS.length} Lab · {u.sessionsCompleted} kuis
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top font-mono text-[11px] text-[var(--muted)] tabular-nums">
                          {u.bookmarksCount} rumus · {u.savedPlotsCount} grafik · {u.notesCount} catatan
                        </td>
                        <td className="px-4 py-3.5 align-top text-[11px] text-[var(--muted)]">{u.signupDevice}</td>
                        <td className="px-4 py-3.5 align-top font-mono text-[11px] text-[var(--muted)]">
                          <div>Daftar: {formatRelativeTime(u.createdAt)}</div>
                          <div>Aktif: {formatRelativeTime(u.updatedAt)}</div>
                        </td>
                        <td className="px-5 py-3.5 align-top text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleInspectCloudUser(u)}
                              aria-label={`Lihat detail akun cloud ${u.fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ source: 'cloud', id: u.uid, name: u.fullName })
                              }
                              aria-label={`Hapus akun cloud ${u.fullName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--danger)] hover:border-[var(--danger)]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Server SQLite Users Section */}
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Database size={18} className="text-[var(--accent)]" />
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--ink)]">
                    Database Server SQLite (.data/mathripay.db)
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Kelola pengguna Email &amp; Kata Sandi — Anda dapat mengubah peran atau menghapus akun secara langsung.
                  </p>
                </div>
              </div>
            </div>

            {usersError && (
              <div className="p-5 text-xs text-[var(--danger)]">{usersError}</div>
            )}

            {usersLoading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="h-11 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
                ))}
              </div>
            ) : filteredServerUsers.length === 0 ? (
              <div className="p-10 text-center text-xs text-[var(--muted)]">
                Belum ada akun terdaftar pada database server yang cocok dengan filter saat ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      <th className="px-5 py-3">Pengguna &amp; Email</th>
                      <th className="px-4 py-3">Peran (Kelola)</th>
                      <th className="px-4 py-3">Progres &amp; XP</th>
                      <th className="px-4 py-3">Simpanan</th>
                      <th className="px-4 py-3">IP &amp; Perangkat</th>
                      <th className="px-4 py-3">Terdaftar &amp; Login</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredServerUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-[var(--surface-subtle)]/40 transition-colors">
                        <td className="px-5 py-3.5 align-top">
                          <div className="font-semibold text-[var(--ink)]">{u.name}</div>
                          <div className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                            {u.email || u.phone || '—'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <select
                            aria-label={`Ubah peran ${u.name}`}
                            value={u.role}
                            disabled={updatingRoleId === u.id}
                            onChange={(e) => void handleUpdateServerUserRole(u.id, e.target.value)}
                            className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-50"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 align-top font-mono tabular-nums">
                          <div className="font-semibold text-[var(--accent)]">{u.xp} XP</div>
                          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                            {u.visitedCount}/{TOPICS.length} Lab · {u.sessionsCompleted} kuis
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top font-mono text-[11px] text-[var(--muted)] tabular-nums">
                          {u.bookmarksCount} rumus · {u.savedPlotsCount} grafik · {u.notesCount} catatan
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="font-mono text-[var(--ink)]">{u.signupIp || '—'}</div>
                          <div className="mt-0.5 text-[11px] text-[var(--muted)]">{u.signupDevice || 'Web'}</div>
                        </td>
                        <td className="px-4 py-3.5 align-top font-mono text-[11px] text-[var(--muted)]">
                          <div>Daftar: {formatRelativeTime(u.createdAt)}</div>
                          <div className="mt-0.5">Login: {formatRelativeTime(u.lastLoginAt)}</div>
                        </td>
                        <td className="px-5 py-3.5 align-top text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleInspectServerUser(u)}
                              aria-label={`Lihat detail akun ${u.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ source: 'server', id: u.id, name: u.name })
                              }
                              aria-label={`Hapus akun ${u.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--danger)] hover:border-[var(--danger)]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : activeTab === 'visitors' ? (
        <div className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              disabled={downloadingKey === 'visits-csv'}
              onClick={() =>
                void downloadProtectedFile('/api/visits/export.csv', 'mathripay-pengunjung.csv', 'visits-csv')
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
            >
              <Download size={14} />
              Ekspor Log Pengunjung CSV
            </button>

            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--danger)] hover:border-[var(--danger)]"
            >
              <Trash2 size={14} />
              Hapus Log Pengunjung
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-4 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Pengunjung Unik</span>
                <Users size={14} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-1.5 font-display text-xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                {summary ? summary.uniqueVisitors : '—'}
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Total Halaman</span>
                <Globe size={14} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-1.5 font-display text-xl sm:text-3xl font-bold text-[var(--ink)] tabular-nums">
                {summary ? summary.totalHits : '—'}
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Aktif (3 Menit)</span>
                <Activity size={14} className="shrink-0 text-[var(--success)]" />
              </div>
              <div className="mt-1.5 font-display text-xl sm:text-3xl font-bold text-[var(--success)] tabular-nums">
                {summary ? summary.activeNow : '—'}
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-medium text-[var(--muted)]">
                <span className="truncate">Terpopuler</span>
                <Monitor size={14} className="shrink-0 text-[var(--accent)]" />
              </div>
              <div className="mt-1.5 truncate font-mono text-base sm:text-xl font-bold text-[var(--ink)]">
                {summary ? summary.topPage : '—'}
              </div>
            </div>
          </div>

          {/* Analytics Row: 7-Day Activity & Breakdown */}
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-[var(--ink)]">Aktivitas 7 Hari Terakhir</h2>
                <span className="text-[11px] sm:text-xs text-[var(--muted)]">Tampilan halaman per hari</span>
              </div>

              <div className="grid h-44 grid-cols-7 items-end gap-1.5 sm:gap-3 pt-4">
                {(summary?.daily || []).map((d) => {
                  const pct = Math.round((d.hits / maxDailyHits) * 100);
                  return (
                    <div key={d.date} className="flex h-full flex-col items-center justify-end gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-[var(--muted)] tabular-nums">
                        {d.hits}
                      </span>
                      <div className="flex w-full max-w-[36px] flex-1 items-end rounded-md bg-[var(--surface-subtle)] p-0.5">
                        <div
                          className="w-full rounded bg-[var(--accent)] transition-[height] duration-300"
                          style={{ height: `${Math.max(d.hits > 0 ? 10 : 2, pct)}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-[var(--muted)] tabular-nums">
                        {formatShortDate(d.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--ink)]">Halaman Paling Sering Dikunjungi</h2>
                <div className="mt-3 space-y-2.5">
                  {summary?.topPages.length ? (
                    summary.topPages.map((p) => {
                      const pct = summary.uniqueVisitors
                        ? Math.round((100 * p.count) / summary.uniqueVisitors)
                        : 0;
                      return (
                        <div key={p.page} className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                            <span className="truncate text-[var(--ink)]">{p.page}</span>
                            <span className="text-[var(--muted)]">{p.count} sesi</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                            <div className="h-full bg-[var(--accent)]" style={{ width: `${Math.min(100, pct)}%` }} />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-xs text-[var(--muted)]">Belum ada data halaman.</div>
                  )}
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Distribusi Perangkat
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
                  {(['Desktop', 'Mobile', 'Tablet'] as const).map((dev) => (
                    <div key={dev} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                      <div className="text-[11px] text-[var(--muted)]">{dev}</div>
                      <div className="mt-0.5 text-base font-bold text-[var(--ink)]">
                        {summary?.deviceCounts[dev] ?? 0}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Self-Identification / Guestbook Check-in */}
          <form
            onSubmit={handleIdentify}
            className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:flex-row lg:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <label htmlFor="visitor-name" className="block text-xs font-semibold text-[var(--ink)]">
                Tandai Nama / Identitas Sesi Anda (Opsional — Buku Tamu)
              </label>
              <input
                id="visitor-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Contoh: Ahmad Rifai (Pemilik) atau Siswa Kelas XII"
                maxLength={60}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <label htmlFor="visitor-note" className="block text-xs font-semibold text-[var(--muted)]">
                Catatan Kunjungan
              </label>
              <input
                id="visitor-note"
                type="text"
                value={guestNote}
                onChange={(e) => setGuestNote(e.target.value)}
                placeholder="Contoh: Sedang mencoba lab Kalkulus & Plotter"
                maxLength={120}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingId || !guestName.trim()}
              className="inline-flex h-[38px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {savedBanner ? <Check size={14} /> : <UserCheck size={14} />}
              {savedBanner ? 'Identitas Tersimpan' : 'Simpan Identitas'}
            </button>
          </form>

          {/* High-Density Visitor Table */}
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
                {(
                  [
                    ['semua', 'Semua'],
                    ['aktif', 'Aktif'],
                    ['akun', 'Masuk / Terdaftar'],
                    ['bernama', 'Teridentifikasi'],
                    ['desktop', 'Desktop'],
                    ['mobile', 'Mobile/Tablet'],
                  ] as [FilterTab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      filter === key
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama, email, IP, browser, halaman..."
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            {loading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((row) => (
                  <div key={row} className="h-11 animate-pulse rounded-lg bg-[var(--surface-subtle)]" />
                ))}
              </div>
            ) : filteredVisits.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--muted)]">
                Belum ada catatan pengunjung yang cocok dengan filter saat ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/50 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      <th className="px-5 py-3">Pengunjung &amp; Akun</th>
                      <th className="px-4 py-3">IP &amp; Lokasi Waktu</th>
                      <th className="px-4 py-3">Perangkat &amp; Browser</th>
                      <th className="px-4 py-3">Halaman Dikunjungi</th>
                      <th className="px-4 py-3 text-right">Hit</th>
                      <th className="px-5 py-3 text-right">Status &amp; Waktu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredVisits.map((v) => {
                      const online = isOnline(v.lastSeenAt);
                      const isCurrentSession = v.sessionId === mySessionId;
                      return (
                        <tr key={v.id} className="hover:bg-[var(--surface-subtle)]/40 transition-colors">
                          <td className="px-5 py-3.5 align-top">
                            <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
                              <span>{v.visitorName || 'Pengunjung Anonim'}</span>
                              {isCurrentSession && (
                                <span className="font-mono text-[10px] font-semibold text-[var(--accent)]">
                                  (Sesi Anda)
                                </span>
                              )}
                            </div>
                            {v.authEmail && (
                              <div className="mt-0.5 font-mono text-[11px] text-[var(--accent)]">
                                Akun: {v.authEmail} {v.authRole ? `· ${v.authRole}` : ''}
                              </div>
                            )}
                            {v.visitorNote && (
                              <div className="mt-0.5 text-[11px] text-[var(--muted)]">{v.visitorNote}</div>
                            )}
                            <div className="mt-0.5 font-mono text-[10px] text-[var(--muted)]">
                              ID: {v.sessionId.slice(0, 12)} · Dari: {v.referrer}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top font-mono tabular-nums">
                            <div className="font-medium text-[var(--ink)]">{v.ip}</div>
                            <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                              {v.timezone} · {v.language}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top">
                            <div className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
                              <DeviceIcon device={v.device} />
                              <span>
                                {v.browser} · {v.os}
                              </span>
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-[var(--muted)] tabular-nums">
                              {v.device} · Layar {v.screen}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top font-mono">
                            <div className="font-semibold text-[var(--ink)]">{v.path}</div>
                            <div className="mt-0.5 max-w-[220px] truncate text-[11px] text-[var(--muted)]">
                              Riwayat: {v.pagesVisited.join(' → ')}
                            </div>
                          </td>

                          <td className="px-4 py-3.5 align-top text-right font-mono font-semibold text-[var(--ink)] tabular-nums">
                            {v.hitCount}×
                          </td>

                          <td className="px-5 py-3.5 align-top text-right tabular-nums">
                            <div
                              className={`inline-flex items-center gap-1 font-semibold ${
                                online ? 'text-[var(--success)]' : 'text-[var(--muted)]'
                              }`}
                            >
                              {online ? 'Aktif Sekarang' : 'Selesai'}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                              {formatRelativeTime(v.lastSeenAt)}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : activeTab === 'monetization' ? (
        <OwnerMonetizationPanel
          getOwnerHeaders={getOwnerHeaders}
          downloadProtectedFile={downloadProtectedFile}
        />
      ) : (
        /* Tab 3: Kelola Web, OTP Gateway, SEO Google & Panduan Database */
        <div className="min-w-0 space-y-6">
          <OwnerOtpGatewayPanel getOwnerHeaders={getOwnerHeaders} />

          {/* Google Search Hosting & Indexing Console */}
          <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  <Globe size={15} className="shrink-0" />
                  <span>Hosting &amp; Indeks Pencarian Google</span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--muted)] max-w-2xl">
                  Kelola alamat publik web, verifikasi Google Search Console, serta pantau peta situs (Sitemap XML) agar seluruh {TOPICS.length} laboratorium simulasi muncul di hasil pencarian Google.
                </p>
              </div>
              <div className="font-mono text-xs text-[var(--success)] font-semibold shrink-0">
                {seoData ? `${seoData.indexedRoutesCount} URL Siap Terindeks` : `${9 + TOPICS.length} URL Siap Terindeks`}
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {/* Public URLs & Endpoints */}
              <div className="min-w-0 space-y-3">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-3.5 sm:p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      URL Publik Aktif (Hosting Saat Ini)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyText(
                            seoData?.activeBaseUrl ||
                              seoData?.defaultSharedUrl ||
                              'https://mathripay1grafika.ai.studio',
                            'shared-url'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                      >
                        {copiedKey === 'shared-url' ? <Check size={12} /> : <Copy size={12} />}
                        {copiedKey === 'shared-url' ? 'Disalin' : 'Salin'}
                      </button>
                      <a
                        href={
                          seoData?.activeBaseUrl ||
                          seoData?.defaultSharedUrl ||
                          'https://mathripay1grafika.ai.studio'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] hover:border-[var(--accent)]"
                      >
                        Buka <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>
                  <div className="break-all font-mono text-[11px] text-[var(--accent)]">
                    {seoData?.activeBaseUrl ||
                      seoData?.defaultSharedUrl ||
                      'https://mathripay1grafika.ai.studio'}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                    Gunakan URL domain publik (Vercel, Render, Cloud Run, atau Shared URL; hindari{' '}
                    <code>ais-dev-...</code>) saat mendaftar ke Google Search Console dan tambahkan ke{' '}
                    <strong className="text-[var(--ink)]">Authorized Domains</strong> Firebase Auth jika memakai domain baru.
                  </p>
                </div>

                {/* Live Public Access & Googlebot Probe */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      Cek Akses Publik Googlebot &amp; Verifikasi Live
                    </span>
                    <button
                      type="button"
                      disabled={seoProbing}
                      onClick={() => void runSeoProbe()}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-50"
                    >
                      <RefreshCw size={12} className={seoProbing ? 'animate-spin' : ''} />
                      {seoProbing ? 'Memeriksa...' : 'Uji URL Publik'}
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="url"
                      value={probeUrlInput}
                      onChange={(e) => setProbeUrlInput(e.target.value)}
                      placeholder="https://domain-anda.com"
                      className="flex-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  {seoProbe && (
                    <div
                      className={`rounded-lg border p-3 text-[11px] leading-relaxed space-y-2 ${
                        seoProbe.authGateDetected || !seoProbe.publicAccessible
                          ? 'border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--ink)]'
                          : 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--ink)]'
                      }`}
                    >
                      <div className="flex items-start gap-2 font-semibold">
                        {seoProbe.authGateDetected || !seoProbe.publicAccessible ? (
                          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-[var(--warning)]" />
                        ) : (
                          <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--success)]" />
                        )}
                        <span>
                          {seoProbe.authGateDetected
                            ? `Terdeteksi Pengalihan Login (HTTP ${seoProbe.homeStatus})`
                            : seoProbe.publicAccessible
                              ? `Terbuka untuk Publik & Googlebot (HTTP ${seoProbe.homeStatus})`
                              : `Status HTTP ${seoProbe.homeStatus}`}
                        </span>
                      </div>
                      <p className="text-[var(--muted)]">{seoProbe.diagnosis}</p>
                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                        <div>Beranda: HTTP {seoProbe.homeStatus}</div>
                        <div>Sitemap: {seoProbe.sitemapOk ? 'HTTP 200 OK' : `HTTP ${seoProbe.sitemapStatus}`}</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[var(--ink)]">Sitemap XML</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyText(seoData?.sitemapUrl || `${window.location.origin}/sitemap.xml`, 'sitemap')}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                      >
                        {copiedKey === 'sitemap' ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === 'sitemap' ? 'Disalin' : 'Salin'}
                      </button>
                    </div>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-mono text-[11px] text-[var(--muted)] hover:text-[var(--accent)]"
                    >
                      /sitemap.xml ({seoData ? seoData.indexedRoutesCount : 9 + TOPICS.length} URL)
                    </a>
                  </div>

                  <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[var(--ink)]">Robots.txt</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyText(seoData?.robotsUrl || `${window.location.origin}/robots.txt`, 'robots')}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
                      >
                        {copiedKey === 'robots' ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === 'robots' ? 'Disalin' : 'Salin'}
                      </button>
                    </div>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-mono text-[11px] text-[var(--muted)] hover:text-[var(--accent)]"
                    >
                      /robots.txt (Googlebot Allow)
                    </a>
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/40 p-4 space-y-3 text-xs leading-relaxed text-[var(--muted)]">
                  <div className="font-semibold text-[var(--ink)]">
                    Checklist Kesiapan Tampil di Google
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px]">
                      <CheckCircle2 size={14} className="shrink-0 text-[var(--success)]" />
                      <span className="text-[var(--ink)]">SEO &amp; Schema ({9 + TOPICS.length} halaman)</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px]">
                      <CheckCircle2 size={14} className="shrink-0 text-[var(--success)]" />
                      <span className="text-[var(--ink)]">Sitemap.xml &amp; Robots.txt Siap</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px]">
                      {seoProbe?.publicAccessible ? (
                        <CheckCircle2 size={14} className="shrink-0 text-[var(--success)]" />
                      ) : (
                        <AlertTriangle size={14} className="shrink-0 text-[var(--warning)]" />
                      )}
                      <span className="text-[var(--ink)]">
                        {seoProbe?.publicAccessible ? 'Akses Publik Terbuka' : 'Masih Terhalang Login'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px]">
                      {googleVerificationInput.trim() || googleHtmlFileInput.trim() ? (
                        <CheckCircle2 size={14} className="shrink-0 text-[var(--success)]" />
                      ) : (
                        <AlertTriangle size={14} className="shrink-0 text-[var(--warning)]" />
                      )}
                      <span className="text-[var(--ink)]">
                        {googleVerificationInput.trim() || googleHtmlFileInput.trim()
                          ? 'Kode Verifikasi Tersimpan'
                          : 'Butuh Kode Search Console'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1 font-semibold text-[var(--ink)]">
                    Pilihan Hosting Gratis Tercepat (Siap Diindeks Google):
                  </div>
                  <ul className="space-y-1.5 text-[11px] leading-relaxed">
                    <li>
                      <strong className="text-[var(--ink)]">1. AI Studio Publik (Sudah Aktif — 0 Menit):</strong>{' '}
                      Klik <strong className="text-[var(--ink)]">Deploy</strong> di kanan atas agar perubahan terbaru live di{' '}
                      <code className="text-[var(--accent)]">https://mathripay1grafika.ai.studio</code> (langsung HTTP 200 untuk Googlebot).
                    </li>
                    <li>
                      <strong className="text-[var(--ink)]">2. Render.com Free / Koyeb / Railway (Full SSR + API + SQLite):</strong>{' '}
                      Hubungkan repo GitHub; file <code className="text-[var(--ink)]">render.yaml</code> &amp;{' '}
                      <code className="text-[var(--ink)]">Dockerfile</code> sudah tersedia sehingga semua {9 + TOPICS.length} halaman SSR,{' '}
                      <code>/sitemap.xml</code>, dan API langsung jalan gratis.
                    </li>
                    <li>
                      <strong className="text-[var(--ink)]">3. Vercel / Netlify / Cloudflare Pages (Edge Gratis):</strong>{' '}
                      File <code className="text-[var(--ink)]">vercel.json</code> &amp; <code className="text-[var(--ink)]">netlify.toml</code> sudah siap (build{' '}
                      <code>npm run build</code> → output <code>dist</code>) dengan <code>sitemap.xml</code> &amp; <code>robots.txt</code> otomatis ikut terpublikasi.
                    </li>
                  </ul>

                  <div className="pt-1 font-semibold text-[var(--ink)]">
                    3 Langkah Cepat Agar Muncul di Pencarian Google:
                  </div>
                  <ol className="list-decimal space-y-1.5 pl-4">
                    <li>
                      <strong className="text-[var(--ink)]">Pilih Alamat Publik Aktif:</strong> Pakai{' '}
                      <code className="text-[var(--ink)]">https://mathripay1grafika.ai.studio</code> atau URL gratis Anda dari Render/Vercel/Cloud Run (hindari <code>ais-dev-...</code>).
                    </li>
                    <li>
                      <strong className="text-[var(--ink)]">Verifikasi di Search Console:</strong> Buka{' '}
                      <a
                        href="https://search.google.com/search-console/welcome"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[var(--accent)] hover:underline"
                      >
                        Google Search Console
                      </a>
                      , pilih <strong className="text-[var(--ink)]">Awalan URL (URL Prefix)</strong> → tempel URL publik → pilih <strong className="text-[var(--ink)]">Tag HTML</strong> (kode default sudah terpasang di server, atau simpan token baru di kanan) → klik <strong className="text-[var(--ink)]">Verifikasi</strong>.
                    </li>
                    <li>
                      <strong className="text-[var(--ink)]">Kirim Sitemap &amp; Minta Indeks Cepat:</strong> Buka menu <strong className="text-[var(--ink)]">Peta Situs</strong> → kirim <code className="text-[var(--ink)]">sitemap.xml</code>, lalu gunakan <strong className="text-[var(--ink)]">Inspeksi URL → Minta Pengindeksan</strong> agar Googlebot merayapi dalam 1–3 hari.
                    </li>
                  </ol>
                </div>

                {/* Simulasi Tampilan di Pencarian Google */}
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Pratinjau Hasil Pencarian Google
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-1">
                    <div className="truncate font-mono text-[11px] text-[var(--muted)]">
                      {canonicalBaseUrlInput.trim() || seoData?.defaultSharedUrl || 'https://mathripay-grafika.run.app'}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-[#60a5fa] leading-snug">
                      mathripay.grafika — Studio Simulasi Fisika, Matematika &amp; Rekayasa
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--muted)] line-clamp-2">
                      Studio simulasi Fisika, Matematika, Kalkulus 3D, Kimia &amp; Rekayasa Teknik dengan {TOPICS.length} laboratorium interaktif, pembangun langkah, plotter real-time, dan {healthInfo?.questions ?? 304} soal.
                    </p>
                  </div>
                </div>
              </div>

              {/* Google Search Console Verification Form */}
              <form onSubmit={handleSaveSeoSettings} className="min-w-0 overflow-hidden space-y-4 rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-3.5 sm:p-5">
                <div className="text-xs font-semibold text-[var(--ink)]">
                  Konfigurasi Verifikasi Google Search Console &amp; Domain Kanonik
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="seo-meta-token" className="block text-xs font-medium text-[var(--ink)]">
                    Token Meta Verifikasi Google (<code>google-site-verification</code>) — Paling Disarankan
                  </label>
                  <input
                    id="seo-meta-token"
                    type="text"
                    value={googleVerificationInput}
                    onChange={(e) => setGoogleVerificationInput(e.target.value)}
                    placeholder='Tempel token atau seluruh tag <meta name="google-site-verification" ... />'
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <p className="text-[11px] text-[var(--muted)]">
                    Otomatis disisipkan pada <code>&lt;head&gt;</code> setiap halaman SSR untuk verifikasi instan.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="seo-html-file" className="block text-xs font-medium text-[var(--ink)]">
                    Nama / Isi File Verifikasi HTML Google (Opsional)
                  </label>
                  <input
                    id="seo-html-file"
                    type="text"
                    value={googleHtmlFileInput}
                    onChange={(e) => setGoogleHtmlFileInput(e.target.value)}
                    placeholder="Contoh: google4f9a2c8e1b7d0312.html atau google-site-verification: googleXXXX.html"
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <p className="text-[11px] text-[var(--muted)]">
                    Boleh tempel nama file atau seluruh isi teksnya; server otomatis membalas <code>google-site-verification: namafile.html</code>. Catatan: jika memakai URL baru setelah publish, kirim nama file ke chat agar ditanam permanen di paket build.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="seo-canonical-url" className="block text-xs font-medium text-[var(--ink)]">
                    Domain Kustom / URL Kanonik Utama (Opsional)
                  </label>
                  <input
                    id="seo-canonical-url"
                    type="url"
                    value={canonicalBaseUrlInput}
                    onChange={(e) => setCanonicalBaseUrlInput(e.target.value)}
                    placeholder="Kosongkan untuk deteksi otomatis URL publik"
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                {seoMessage && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      seoMessage.ok
                        ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                        : 'border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]'
                    }`}
                  >
                    {seoMessage.text}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={seoSaving}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-50"
                  >
                    <Save size={14} />
                    {seoSaving ? 'Menyimpan...' : 'Simpan Pengaturan SEO Google'}
                  </button>
                </div>
              </form>
            </div>

            {/* Ready-to-copy HTML Head SEO Snippet */}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  Kode HTML Meta SEO &amp; Verifikasi Google (Otomatis Terpasang di <code>&lt;head&gt;</code>)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const pubUrl =
                      seoData?.defaultSharedUrl || 'https://mathripay1grafika.ai.studio';
                    const metaVer = googleVerificationInput
                      .split(/[\s,]+/)
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((t) => `\n<meta name="google-site-verification" content="${t}" />`)
                      .join('');
                    const snippet = `<title>mathripay.grafika — Studio Simulasi Matematika, Sains & Teknik</title>\n<meta name="description" content="Studio simulasi & kompendium persamaan Fisika, Mekanika Teknik, Teknik Mesin, Sipil, Industri, Kimia & Matematika dengan ${TOPICS.length} laboratorium interaktif dan ${healthInfo?.questions ?? 304} soal." />\n<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />\n<link rel="canonical" href="${canonicalBaseUrlInput.trim() || pubUrl}/" />\n<meta property="og:title" content="mathripay.grafika — Studio Simulasi Matematika, Sains & Teknik" />\n<meta property="og:url" content="${canonicalBaseUrlInput.trim() || pubUrl}/" />\n<meta property="og:image" content="${canonicalBaseUrlInput.trim() || pubUrl}/pwa-512x512.png" />${metaVer}`;
                    void handleCopyText(snippet, 'html-snippet');
                  }}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  {copiedKey === 'html-snippet' ? <Check size={12} /> : <Copy size={12} />}
                  {copiedKey === 'html-snippet' ? 'Kode HTML Disalin' : 'Salin Kode HTML'}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-[11px] leading-relaxed text-[var(--muted)]">
{`<title>mathripay.grafika — Studio Simulasi Matematika, Sains & Teknik</title>
<meta name="description" content="Studio simulasi & kompendium persamaan Fisika, Mekanika Teknik, Teknik Mesin, Sipil, Industri, Kimia & Matematika dengan ${TOPICS.length} laboratorium interaktif dan ${healthInfo?.questions ?? 304} soal." />
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
<link rel="canonical" href="${canonicalBaseUrlInput.trim() || seoData?.defaultSharedUrl || 'https://mathripay1grafika.ai.studio'}/" />${
  googleVerificationInput
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => `\n<meta name="google-site-verification" content="${t}" />`)
    .join('')
}`}
              </pre>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* System Status & Infrastructure */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                <Server size={15} className="shrink-0" />
                Status Infrastruktur Web &amp; Database
              </div>
              <dl className="divide-y divide-[var(--border)] text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-[var(--muted)]">Status Server API</dt>
                  <dd className="font-mono font-semibold text-[var(--success)] text-right">
                    {healthInfo?.ok ? 'Online · Sehat' : 'Memeriksa...'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-[var(--muted)]">Kurikulum &amp; Bank Soal</dt>
                  <dd className="font-mono font-semibold text-[var(--ink)] tabular-nums text-right">
                    {TOPICS.length} Lab · {healthInfo?.questions ?? 304} Soal
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5 gap-3">
                  <dt className="text-[var(--muted)] shrink-0">Firebase Project ID</dt>
                  <dd className="min-w-0 font-mono text-xs text-[var(--ink)] truncate text-right">{firebaseConfig.projectId}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5 gap-3">
                  <dt className="text-[var(--muted)] shrink-0">Firestore Database ID</dt>
                  <dd className="min-w-0 font-mono text-xs text-[var(--ink)] truncate text-right">{firebaseConfig.firestoreDatabaseId}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5 gap-3">
                  <dt className="text-[var(--muted)] shrink-0">Database Server Lokal</dt>
                  <dd className="min-w-0 font-mono text-xs text-[var(--ink)] truncate text-right">
                    {healthInfo?.storage === 'ephemeral-tmp'
                      ? 'Serverless SQLite (/tmp — disarankan Firestore / Render Disk)'
                      : '.data/mathripay.db (SQLite Disk)'}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href={firestoreConsoleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
                >
                  <Cloud size={14} />
                  Buka Cloud Firestore Console
                  <ExternalLink size={12} />
                </a>
                <a
                  href={firebaseAuthConsoleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  Firebase Authentication
                  <ExternalLink size={12} />
                </a>
              </div>
            </section>

            {/* Download & Database Backup Center */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                <Download size={15} />
                Pusat Unduh &amp; Cadangan Database
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                Unduh seluruh catatan akun pengguna, riwayat login/daftar, dan analitik pengunjung dalam format siap olah di Excel, Google Sheets, atau JSON arsip.
              </p>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={downloadingKey === 'backup-users'}
                  onClick={() =>
                    void downloadProtectedFile(
                      '/api/admin/users/export.csv',
                      'mathripay-akun-terdaftar.csv',
                      'backup-users'
                    )
                  }
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-left text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <span>Data Akun Pengguna (.csv)</span>
                  <Download size={14} className="text-[var(--accent)]" />
                </button>

                <button
                  type="button"
                  disabled={downloadingKey === 'backup-events'}
                  onClick={() =>
                    void downloadProtectedFile(
                      '/api/admin/auth-events/export.csv',
                      'mathripay-aktivitas-login-daftar.csv',
                      'backup-events'
                    )
                  }
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-left text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <span>Log Daftar &amp; Login (.csv)</span>
                  <Download size={14} className="text-[var(--accent)]" />
                </button>

                <button
                  type="button"
                  disabled={downloadingKey === 'backup-visits'}
                  onClick={() =>
                    void downloadProtectedFile(
                      '/api/visits/export.csv',
                      'mathripay-pengunjung.csv',
                      'backup-visits'
                    )
                  }
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-left text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <span>Analitik Pengunjung (.csv)</span>
                  <Download size={14} className="text-[var(--accent)]" />
                </button>

                <button
                  type="button"
                  disabled={downloadingKey === 'backup-json'}
                  onClick={() =>
                    void downloadProtectedFile(
                      '/api/admin/backup.json',
                      `mathripay-database-backup-${new Date().toISOString().slice(0, 10)}.json`,
                      'backup-json'
                    )
                  }
                  className="flex items-center justify-between rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 text-left text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <span>Backup Lengkap (.json)</span>
                  <FileJson size={14} className="text-[var(--accent)]" />
                </button>
              </div>
            </section>
          </div>

          {/* Operational Handbook */}
          <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Panduan Singkat Pengelolaan Web &amp; Database Pemilik
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs leading-relaxed text-[var(--muted)]">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-1.5">
                <div className="font-semibold text-[var(--ink)]">1. Tautan Privat Pengelola</div>
                <p>
                  Simpan alamat privat <span className="font-mono text-[var(--ink)]">/kelola-studio-rifai</span> di bookmark browser Anda. Seluruh menu pengelolaan telah dihapus dari tampilan situs publik dan hanya terbuka melalui Google Sign-In terverifikasi.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-1.5">
                <div className="font-semibold text-[var(--ink)]">2. Pantau Pengunjung &amp; Pendaftar</div>
                <p>
                  Setiap pendaftar Email tersimpan di SQLite server dan pendaftar Google tersimpan di Cloud Firestore. Pengunjung yang login juga otomatis terhubung identitas akunnya di tab <strong>Log Pengunjung</strong>.
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-1.5">
                <div className="font-semibold text-[var(--ink)]">3. Kelola Peran, Detail &amp; Cadangkan</div>
                <p>
                  Gunakan dropdown <strong>Peran</strong> untuk memperbarui status akun (Cloud maupun Server), klik ikon mata untuk melihat detail aktivitas belajar, dan unduh <strong>Ekspor CSV / Backup JSON</strong> secara berkala.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* User Detail Inspector Modal */}
      {inspectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-user-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Detail Pengguna ({inspectedUser.source === 'cloud' ? 'Cloud Firestore' : 'Server SQLite'})
                </div>
                <h3 id="inspect-user-title" className="mt-1 font-display text-xl font-bold text-[var(--ink)] truncate">
                  {inspectedUser.name}
                </h3>
                <div className="mt-0.5 font-mono text-xs text-[var(--muted)]">
                  {inspectedUser.email} · {inspectedUser.role}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedUser(null)}
                aria-label="Tutup detail pengguna"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>

            {inspectError && (
              <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 py-2 text-xs text-[var(--danger)]">
                {inspectError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono text-xs tabular-nums">
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">Total XP</div>
                <div className="mt-1 text-base font-bold text-[var(--accent)]">{inspectedUser.xp}</div>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">Lab Dibuka</div>
                <div className="mt-1 text-base font-bold text-[var(--ink)]">
                  {inspectedUser.visitedIds.length}/{TOPICS.length}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">Kuis Selesai</div>
                <div className="mt-1 text-base font-bold text-[var(--ink)]">{inspectedUser.sessionsCompleted}</div>
              </div>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="text-[11px] text-[var(--muted)]">Streak Harian</div>
                <div className="mt-1 text-base font-bold text-[var(--success)]">{inspectedUser.streakCount} hari</div>
              </div>
            </div>

            {inspectLoading ? (
              <div className="space-y-2 py-2">
                <div className="h-8 animate-pulse rounded bg-[var(--surface-subtle)]" />
                <div className="h-8 animate-pulse rounded bg-[var(--surface-subtle)]" />
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="mb-1.5 font-semibold text-[var(--ink)]">
                    Materi Laboratorium yang Sudah Dibuka ({inspectedUser.visitedIds.length})
                  </div>
                  {inspectedUser.visitedIds.length === 0 ? (
                    <div className="text-[var(--muted)]">Belum ada laboratorium yang dibuka.</div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {inspectedUser.visitedIds.slice(0, 24).map((tid) => (
                        <span
                          key={tid}
                          className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px] text-[var(--ink)]"
                        >
                          {byId[tid]?.title || tid}
                        </span>
                      ))}
                      {inspectedUser.visitedIds.length > 24 && (
                        <span className="px-2 py-1 font-mono text-[11px] text-[var(--muted)]">
                          +{inspectedUser.visitedIds.length - 24} lab lainnya
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 font-semibold text-[var(--ink)]">
                    Grafik Plotter Tersimpan ({inspectedUser.savedPlots.length}) · Rumus Favorit ({inspectedUser.bookmarks.length})
                  </div>
                  {inspectedUser.savedPlots.length === 0 ? (
                    <div className="text-[var(--muted)]">Belum ada grafik tersimpan.</div>
                  ) : (
                    <ul className="space-y-1.5">
                      {inspectedUser.savedPlots.slice(0, 8).map((p) => (
                        <li
                          key={p.id}
                          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                        >
                          <div className="font-semibold text-[var(--ink)]">{p.title}</div>
                          <div className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                            {p.exprs.join(' ; ')}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {Object.keys(inspectedUser.notes).length > 0 && (
                  <div>
                    <div className="mb-1.5 font-semibold text-[var(--ink)]">
                      Catatan Belajar ({Object.keys(inspectedUser.notes).length})
                    </div>
                    <div className="space-y-1.5">
                      {Object.entries(inspectedUser.notes)
                        .slice(0, 5)
                        .map(([tid, text]) => (
                          <div
                            key={tid}
                            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2"
                          >
                            <div className="font-semibold text-[var(--accent)]">{byId[tid]?.title || tid}</div>
                            <div className="mt-0.5 text-[var(--muted)] line-clamp-2">{text}</div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-[var(--border)] pt-3 font-mono text-[11px] text-[var(--muted)] space-y-0.5">
                  <div>Perangkat Pendaftaran: {inspectedUser.signupDevice}{inspectedUser.signupIp ? ` · IP ${inspectedUser.signupIp}` : ''}</div>
                  <div>Terdaftar: {formatDateTime(inspectedUser.createdAt)} · Aktif Terakhir: {formatDateTime(inspectedUser.lastActiveAt)}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-xl">
            <h3 id="delete-account-title" className="font-display text-xl font-bold text-[var(--ink)]">
              Hapus akun {deleteTarget.name}?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Data profil, progres belajar, catatan, dan sesi milik akun ini akan dihapus permanen dari{' '}
              {deleteTarget.source === 'cloud' ? 'Cloud Firestore' : 'database server SQLite'}.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteAccount()}
                className="rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Ya, Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Visits Confirmation Modal */}
      {confirmClear && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-visits-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-xl">
            <h3 id="clear-visits-title" className="font-display text-xl font-bold text-[var(--ink)]">
              Hapus seluruh catatan pengunjung?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Semua riwayat kunjungan yang tercatat pada server saat ini akan dihapus permanen. Anda dapat mengekspor CSV terlebih dahulu sebelum menghapus.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleClear()}
                className="rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Ya, Hapus Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {confirmLogout && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-logout-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4 shadow-xl">
            <h3 id="owner-logout-title" className="font-display text-xl font-bold text-[var(--ink)]">
              Keluar dari Konsol Pemilik?
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Apakah Anda yakin ingin keluar dari sesi pengelola? Anda harus verifikasi ulang melalui akun Google pemilik untuk membuka konsol ini kembali.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogout(false);
                  void logout();
                }}
                className="rounded-lg bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Ya, Keluar Sesi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
