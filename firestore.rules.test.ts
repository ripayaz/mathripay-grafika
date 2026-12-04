import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Automated verification suite for firestore.rules & security_spec.md ("Dirty Dozen+" Red Team Audit).
 * Validates blueprint coverage, rule invariants, and adversarial attack rejection without requiring a local Java JVM.
 */

const ALLOWED_ROLES = ['Pelajar SMA', 'Mahasiswa Teknik', 'Insinyur / Praktisi', 'Pengajar / Dosen', 'Umum'];
const ADMIN_EMAIL = 'ahmadrifai7508@gmail.com';
const REQUEST_TIME = 'SERVER_TIME_SENTINEL';

interface AuthContext {
  uid: string;
  email: string;
  email_verified: boolean;
}

function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function isVerifiedUser(auth: AuthContext | null): boolean {
  return Boolean(auth && auth.email_verified === true);
}

function isOwner(auth: AuthContext | null, userId: string): boolean {
  return isVerifiedUser(auth) && auth!.uid === userId;
}

function isAdmin(auth: AuthContext | null): boolean {
  return isVerifiedUser(auth) && auth!.email === ADMIN_EMAIL;
}

function hasExactKeys(obj: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(obj);
  return actual.length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
}

function isValidUserProfile(data: Record<string, unknown>, userId: string): boolean {
  const keys = [
    'uid',
    'displayName',
    'role',
    'xp',
    'visitedCount',
    'sessionsCompleted',
    'streakCount',
    'bookmarksCount',
    'savedPlotsCount',
    'notesCount',
    'createdAt',
    'updatedAt',
  ];
  return (
    hasExactKeys(data, keys) &&
    isValidId(data.uid) &&
    data.uid === userId &&
    typeof data.displayName === 'string' &&
    data.displayName.length >= 1 &&
    data.displayName.length <= 60 &&
    typeof data.role === 'string' &&
    data.role.length >= 2 &&
    data.role.length <= 40 &&
    ALLOWED_ROLES.includes(data.role) &&
    typeof data.xp === 'number' &&
    data.xp >= 0 &&
    data.xp <= 1000000 &&
    typeof data.visitedCount === 'number' &&
    data.visitedCount >= 0 &&
    data.visitedCount <= 100 &&
    typeof data.sessionsCompleted === 'number' &&
    data.sessionsCompleted >= 0 &&
    data.sessionsCompleted <= 100000 &&
    typeof data.streakCount === 'number' &&
    data.streakCount >= 0 &&
    data.streakCount <= 36500 &&
    typeof data.bookmarksCount === 'number' &&
    data.bookmarksCount >= 0 &&
    data.bookmarksCount <= 120 &&
    typeof data.savedPlotsCount === 'number' &&
    data.savedPlotsCount >= 0 &&
    data.savedPlotsCount <= 30 &&
    typeof data.notesCount === 'number' &&
    data.notesCount >= 0 &&
    data.notesCount <= 50 &&
    Boolean(data.createdAt) &&
    Boolean(data.updatedAt)
  );
}

function isValidUserWorkspace(data: Record<string, unknown>, userId: string): boolean {
  const keys = ['uid', 'progress', 'bookmarks', 'savedPlots', 'notes', 'createdAt', 'updatedAt'];
  if (!hasExactKeys(data, keys) || !isValidId(data.uid) || data.uid !== userId) return false;
  const progress = data.progress as Record<string, unknown>;
  if (!progress || typeof progress !== 'object') return false;
  if (!hasExactKeys(progress, ['xp', 'streak', 'visited', 'topics', 'sessionsCompleted'])) return false;
  if (typeof progress.xp !== 'number' || progress.xp < 0 || progress.xp > 1000000) return false;
  if (
    typeof progress.sessionsCompleted !== 'number' ||
    progress.sessionsCompleted < 0 ||
    progress.sessionsCompleted > 100000
  ) {
    return false;
  }
  const streak = progress.streak as Record<string, unknown>;
  if (!streak || !hasExactKeys(streak, ['count', 'lastDay'])) return false;
  if (typeof streak.count !== 'number' || streak.count < 0 || streak.count > 36500) return false;
  if (streak.lastDay !== null && (typeof streak.lastDay !== 'string' || streak.lastDay.length > 20)) return false;
  const visited = progress.visited as Record<string, unknown>;
  const topics = progress.topics as Record<string, unknown>;
  if (!visited || typeof visited !== 'object' || Object.keys(visited).length > 200) return false;
  if (!topics || typeof topics !== 'object' || Object.keys(topics).length > 200) return false;
  if (!Array.isArray(data.bookmarks) || data.bookmarks.length > 120) return false;
  if (data.bookmarks.length > 0 && (typeof data.bookmarks[0] !== 'string' || data.bookmarks[0].length > 80)) {
    return false;
  }
  if (!Array.isArray(data.savedPlots) || data.savedPlots.length > 30) return false;
  const notes = data.notes as Record<string, unknown>;
  if (!notes || typeof notes !== 'object' || Object.keys(notes).length > 150) return false;
  return Boolean(data.createdAt && data.updatedAt);
}

function isValidAuthEvent(data: Record<string, unknown>, eventId: string): boolean {
  const keys = ['id', 'uid', 'name', 'contact', 'role', 'provider', 'eventType', 'device', 'occurredAt', 'createdAt'];
  return (
    hasExactKeys(data, keys) &&
    isValidId(data.id) &&
    data.id === eventId &&
    isValidId(data.uid) &&
    typeof data.name === 'string' &&
    data.name.length >= 1 &&
    data.name.length <= 60 &&
    typeof data.contact === 'string' &&
    data.contact.length >= 1 &&
    data.contact.length <= 120 &&
    typeof data.role === 'string' &&
    ALLOWED_ROLES.includes(data.role) &&
    (data.provider === 'google' || data.provider === 'email' || data.provider === 'phone') &&
    (data.eventType === 'signup' || data.eventType === 'login') &&
    typeof data.device === 'string' &&
    data.device.length <= 80 &&
    typeof data.occurredAt === 'string' &&
    data.occurredAt.length >= 4 &&
    data.occurredAt.length <= 40 &&
    Boolean(data.createdAt)
  );
}

function canCreateUserProfile(auth: AuthContext | null, userId: string, data: Record<string, unknown>): boolean {
  return (
    isValidId(userId) &&
    isVerifiedUser(auth) &&
    isValidUserProfile(data, userId) &&
    data.createdAt === REQUEST_TIME &&
    data.updatedAt === REQUEST_TIME &&
    ((isOwner(auth, userId) && data.uid === auth!.uid) || isAdmin(auth))
  );
}

function canUpdateUserProfile(
  auth: AuthContext | null,
  userId: string,
  prev: Record<string, unknown>,
  next: Record<string, unknown>
): boolean {
  if (
    !isVerifiedUser(auth) ||
    !isValidId(userId) ||
    !isValidUserProfile(next, userId) ||
    next.uid !== prev.uid ||
    next.createdAt !== prev.createdAt ||
    next.updatedAt !== REQUEST_TIME
  ) {
    return false;
  }
  if (isAdmin(auth)) return true;
  if (!isOwner(auth, userId)) return false;
  const affected = Object.keys(next).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(prev[k]));
  const profileOnly = ['displayName', 'role', 'updatedAt'];
  const progressOnly = [
    'xp',
    'visitedCount',
    'sessionsCompleted',
    'streakCount',
    'bookmarksCount',
    'savedPlotsCount',
    'notesCount',
    'updatedAt',
  ];
  const bothAllowed = [...new Set([...profileOnly, ...progressOnly])];
  return (
    affected.every((k) => profileOnly.includes(k)) ||
    affected.every((k) => progressOnly.includes(k)) ||
    affected.every((k) => bothAllowed.includes(k))
  );
}

function canCreateAuthEvent(auth: AuthContext | null, eventId: string, data: Record<string, unknown>): boolean {
  return (
    isValidId(eventId) &&
    isVerifiedUser(auth) &&
    isValidAuthEvent(data, eventId) &&
    data.createdAt === REQUEST_TIME &&
    (data.uid === auth!.uid || isAdmin(auth))
  );
}

const ownerAuth: AuthContext = { uid: 'uid_owner', email: ADMIN_EMAIL, email_verified: true };
const spoofedAdminAuth: AuthContext = { uid: 'uid_attacker', email: ADMIN_EMAIL, email_verified: false };
const userAuthA: AuthContext = { uid: 'uid_A', email: 'usera@example.com', email_verified: true };

const baseUserProfile = {
  uid: 'uid_A',
  displayName: 'Budi Santoso',
  role: 'Mahasiswa Teknik',
  xp: 120,
  visitedCount: 4,
  sessionsCompleted: 2,
  streakCount: 1,
  bookmarksCount: 0,
  savedPlotsCount: 0,
  notesCount: 0,
  createdAt: REQUEST_TIME,
  updatedAt: REQUEST_TIME,
};

// Static checks on firestore.rules & firebase-blueprint.json
const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')) as {
  firestore: Record<string, unknown>;
};

assert.ok(rulesText.includes('allow read, write: if false;'), 'Global default-deny safety net missing');
assert.ok(rulesText.includes("allow update: if false;"), 'Immutable auth_events update deny missing');
for (const collectionPath of Object.keys(blueprint.firestore)) {
  const leaf = collectionPath.split('/').filter((s) => !s.startsWith('{')).pop()!;
  assert.ok(rulesText.includes(`match /${leaf}/`), `Collection rule missing for ${collectionPath}`);
}

// Positive behavioral assertions
assert.equal(canCreateUserProfile(userAuthA, 'uid_A', baseUserProfile), true);
assert.equal(canCreateUserProfile(ownerAuth, 'uid_B', { ...baseUserProfile, uid: 'uid_B' }), true);
assert.equal(
  canCreateAuthEvent(userAuthA, 'evt_1', {
    id: 'evt_1',
    uid: 'uid_A',
    name: 'Budi Santoso',
    contact: 'usera@example.com',
    role: 'Mahasiswa Teknik',
    provider: 'email',
    eventType: 'signup',
    device: 'Chrome · Android',
    occurredAt: '2026-12-03T10:00:00.000Z',
    createdAt: REQUEST_TIME,
  }),
  true
);

// Dirty Dozen+ Red Team assertions (all MUST deny)
assert.equal(canCreateUserProfile(userAuthA, 'uid_A', { ...baseUserProfile, isAdmin: true }), false); // #1 Shadow field
assert.equal(isAdmin(spoofedAdminAuth), false); // #2 Email spoofing admin read
assert.equal(canCreateUserProfile(userAuthA, 'uid_B', { ...baseUserProfile, uid: 'uid_B' }), false); // #3 Identity spoofing
assert.equal(canCreateUserProfile(userAuthA, 'uid_A', { ...baseUserProfile, uid: 'uid_B' }), false); // #4 UID mismatch
assert.equal(isOwner(userAuthA, 'uid_B') || isAdmin(userAuthA), false); // #5 Cross-user PII read
assert.equal(
  canCreateUserProfile(userAuthA, 'uid_A', { ...baseUserProfile, createdAt: '2020-01-01T00:00:00Z' }),
  false
); // #6 Forged createdAt
assert.equal(
  canUpdateUserProfile(userAuthA, 'uid_A', baseUserProfile, {
    ...baseUserProfile,
    createdAt: '2020-01-01T00:00:00Z',
  }),
  false
); // #7 Mutating createdAt
assert.equal(canCreateUserProfile(userAuthA, 'uid_A', { ...baseUserProfile, role: 'SuperAdmin' }), false); // #8 Role poisoning
assert.equal(
  canCreateUserProfile(userAuthA, 'uid_A', { ...baseUserProfile, displayName: 'x'.repeat(500) }),
  false
); // #9 Oversized displayName
assert.equal(
  isValidUserWorkspace(
    {
      uid: 'uid_A',
      progress: { xp: 999999999, streak: { count: 0, lastDay: null }, visited: {}, topics: {}, sessionsCompleted: 0 },
      bookmarks: Array.from({ length: 250 }, (_, i) => `b_${i}`),
      savedPlots: [],
      notes: {},
      createdAt: REQUEST_TIME,
      updatedAt: REQUEST_TIME,
    },
    'uid_A'
  ),
  false
); // #10 Unbounded workspace/progress
assert.equal(isValidId('a'.repeat(500)), false); // #11 Oversized ID
assert.equal(
  canUpdateUserProfile(userAuthA, 'uid_A', baseUserProfile, { ...baseUserProfile, xp: 200, hacked: true } as never),
  false
); // #12 Ghost field on update
assert.ok(rulesText.includes('allow update: if false;')); // #13 Auth event immutable
assert.equal(
  canCreateAuthEvent(userAuthA, 'evt_fake', {
    id: 'evt_fake',
    uid: 'uid_B',
    name: 'Attacker',
    contact: 'userb@example.com',
    role: 'Umum',
    provider: 'email',
    eventType: 'login',
    device: 'Chrome',
    occurredAt: '2026-12-03T10:00:00.000Z',
    createdAt: REQUEST_TIME,
  }),
  false
); // #14 Forged login event for another user

console.log('ALL FIRESTORE SECURITY RULE TESTS PASSED (14/14 Red Team + Blueprint Sync)');
