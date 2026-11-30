import { getDb } from './db.ts';

const MAX_VISITS = 1000;

export interface VisitRecord {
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

interface VisitRow {
  id: string;
  session_id: string;
  visitor_name: string;
  visitor_note: string;
  auth_user_id?: string;
  auth_email?: string;
  auth_role?: string;
  ip: string;
  browser: string;
  os: string;
  device: string;
  language: string;
  timezone: string;
  screen: string;
  referrer: string;
  path: string;
  pages_visited_json: string;
  hit_count: number;
  first_seen_at: string;
  last_seen_at: string;
}

function rowToVisit(r: VisitRow): VisitRecord {
  let pagesVisited: string[] = [r.path || '/'];
  try {
    const parsed = JSON.parse(r.pages_visited_json);
    if (Array.isArray(parsed)) pagesVisited = parsed;
  } catch {
    // ignore
  }
  return {
    id: r.id,
    sessionId: r.session_id,
    visitorName: r.visitor_name,
    visitorNote: r.visitor_note,
    authUserId: r.auth_user_id || '',
    authEmail: r.auth_email || '',
    authRole: r.auth_role || '',
    ip: r.ip,
    browser: r.browser,
    os: r.os,
    device: (r.device === 'Mobile' || r.device === 'Tablet' ? r.device : 'Desktop') as VisitRecord['device'],
    language: r.language,
    timezone: r.timezone,
    screen: r.screen,
    referrer: r.referrer,
    path: r.path,
    pagesVisited,
    hitCount: Number(r.hit_count) || 1,
    firstSeenAt: r.first_seen_at,
    lastSeenAt: r.last_seen_at,
  };
}

export function loadVisits(): VisitRecord[] {
  try {
    const db = getDb();
    const rows = db
      .prepare(`SELECT * FROM visits ORDER BY last_seen_at DESC LIMIT ?`)
      .all(MAX_VISITS) as unknown as VisitRow[];
    return rows.map(rowToVisit);
  } catch {
    return [];
  }
}

export function parseUserAgent(
  ua: string,
  maxTouchPoints = 0
): {
  browser: string;
  os: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
} {
  const s = ua || '';
  const isIPadOS = /Macintosh/i.test(s) && maxTouchPoints > 1;

  let device: 'Desktop' | 'Mobile' | 'Tablet' = 'Desktop';
  if (isIPadOS || /iPad|Tablet|PlayBook|Silk/i.test(s) || (/Android/i.test(s) && !/Mobile/i.test(s))) {
    device = 'Tablet';
  } else if (/Mobile|iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini/i.test(s)) {
    device = 'Mobile';
  }

  let os = 'Tidak diketahui';
  if (isIPadOS || /iPad/i.test(s)) os = 'iPadOS';
  else if (/iPhone|iPod/i.test(s)) os = 'iOS (iPhone)';
  else if (/Android/i.test(s)) os = 'Android';
  else if (/Windows NT 10/i.test(s)) os = 'Windows 10/11';
  else if (/Windows/i.test(s)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(s)) os = 'macOS';
  else if (/Linux/i.test(s)) os = 'Linux';
  else if (/CrOS/i.test(s)) os = 'ChromeOS';

  let browser = 'Lainnya';
  if (/Edg\/|EdgiOS/i.test(s)) browser = 'Edge';
  else if (/OPR\/|Opera/i.test(s)) browser = 'Opera';
  else if (/CriOS/i.test(s) || (/Chrome\//i.test(s) && !/Edg\//i.test(s))) browser = 'Chrome';
  else if (/FxiOS|Firefox\//i.test(s)) browser = 'Firefox';
  else if (/Safari\//i.test(s) && !/Chrome\/|CriOS/i.test(s)) browser = 'Safari';
  else if (/curl|wget|python/i.test(s)) browser = 'CLI / Bot';

  return { browser, os, device };
}

export function extractClientIp(headers: Record<string, string | string[] | undefined>, remoteAddr?: string): string {
  const xff = headers['x-forwarded-for'];
  const raw = Array.isArray(xff) ? xff[0] : xff;
  if (raw && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  const addr = remoteAddr || '127.0.0.1';
  return addr.startsWith('::ffff:') ? addr.slice(7) : addr;
}

export function recordVisit(input: {
  sessionId: string;
  path: string;
  referrer?: string;
  timezone?: string;
  screen?: string;
  language?: string;
  maxTouchPoints?: number;
  visitorName?: string;
  visitorNote?: string;
  authUserId?: string;
  authEmail?: string;
  authRole?: string;
  userName?: string;
  userAgent: string;
  ip: string;
}): VisitRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const parsedUa = parseUserAgent(input.userAgent, input.maxTouchPoints);
  const cleanPath = (input.path || '/').slice(0, 120);
  const sid = (input.sessionId || '').slice(0, 64) || `anon-${Date.now()}`;
  const cleanAuthId = (input.authUserId || '').trim().slice(0, 128);
  const cleanAuthEmail = (input.authEmail || '').trim().toLowerCase().slice(0, 120);
  const cleanAuthRole = (input.authRole || '').trim().slice(0, 40);
  const cleanUserName = (input.userName || '').trim().slice(0, 60);

  const existingRow = db
    .prepare(`SELECT * FROM visits WHERE session_id = ?`)
    .get(sid) as unknown as VisitRow | undefined;

  if (existingRow) {
    const existing = rowToVisit(existingRow);
    const pages = existing.pagesVisited.includes(cleanPath)
      ? existing.pagesVisited
      : [...existing.pagesVisited, cleanPath].slice(-20);

    const nextIp = input.ip || existing.ip;
    const nextTz = input.timezone ? input.timezone.slice(0, 64) : existing.timezone;
    const nextScreen = input.screen ? input.screen.slice(0, 32) : existing.screen;
    const nextName =
      input.visitorName !== undefined
        ? input.visitorName.trim().slice(0, 60)
        : existing.visitorName || cleanUserName;
    const nextNote =
      input.visitorNote !== undefined ? input.visitorNote.trim().slice(0, 120) : existing.visitorNote;
    const nextAuthId = cleanAuthId || existing.authUserId;
    const nextAuthEmail = cleanAuthEmail || existing.authEmail;
    const nextAuthRole = cleanAuthRole || existing.authRole;
    const nextHitCount = existing.hitCount + 1;

    db.prepare(`
      UPDATE visits
      SET ip = ?, path = ?, pages_visited_json = ?, hit_count = ?, last_seen_at = ?,
          timezone = ?, screen = ?, visitor_name = ?, visitor_note = ?,
          auth_user_id = ?, auth_email = ?, auth_role = ?
      WHERE session_id = ?
    `).run(
      nextIp,
      cleanPath,
      JSON.stringify(pages),
      nextHitCount,
      now,
      nextTz,
      nextScreen,
      nextName,
      nextNote,
      nextAuthId,
      nextAuthEmail,
      nextAuthRole,
      sid
    );

    return {
      ...existing,
      ip: nextIp,
      path: cleanPath,
      pagesVisited: pages,
      hitCount: nextHitCount,
      lastSeenAt: now,
      timezone: nextTz,
      screen: nextScreen,
      visitorName: nextName,
      visitorNote: nextNote,
      authUserId: nextAuthId,
      authEmail: nextAuthEmail,
      authRole: nextAuthRole,
    };
  }

  const created: VisitRecord = {
    id: `v_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    sessionId: sid,
    visitorName: (input.visitorName || cleanUserName || '').trim().slice(0, 60),
    visitorNote: (input.visitorNote || '').trim().slice(0, 120),
    authUserId: cleanAuthId,
    authEmail: cleanAuthEmail,
    authRole: cleanAuthRole,
    ip: input.ip || 'Tidak tersedia',
    browser: parsedUa.browser,
    os: parsedUa.os,
    device: parsedUa.device,
    language: (input.language || 'id').slice(0, 24),
    timezone: (input.timezone || 'UTC').slice(0, 64),
    screen: (input.screen || '—').slice(0, 32),
    referrer: (input.referrer || 'Langsung').slice(0, 160),
    path: cleanPath,
    pagesVisited: [cleanPath],
    hitCount: 1,
    firstSeenAt: now,
    lastSeenAt: now,
  };

  db.prepare(`
    INSERT INTO visits (
      id, session_id, visitor_name, visitor_note, auth_user_id, auth_email, auth_role,
      ip, browser, os, device, language, timezone, screen, referrer, path,
      pages_visited_json, hit_count, first_seen_at, last_seen_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    created.id,
    created.sessionId,
    created.visitorName,
    created.visitorNote,
    created.authUserId,
    created.authEmail,
    created.authRole,
    created.ip,
    created.browser,
    created.os,
    created.device,
    created.language,
    created.timezone,
    created.screen,
    created.referrer,
    created.path,
    JSON.stringify(created.pagesVisited),
    created.hitCount,
    created.firstSeenAt,
    created.lastSeenAt
  );

  return created;
}

export function identifyVisitor(sessionId: string, visitorName: string, visitorNote: string): VisitRecord | null {
  const db = getDb();
  const existingRow = db
    .prepare(`SELECT * FROM visits WHERE session_id = ?`)
    .get(sessionId) as unknown as VisitRow | undefined;
  if (!existingRow) return null;

  const now = new Date().toISOString();
  const name = visitorName.trim().slice(0, 60);
  const note = visitorNote.trim().slice(0, 120);
  db.prepare(`UPDATE visits SET visitor_name = ?, visitor_note = ?, last_seen_at = ? WHERE session_id = ?`).run(
    name,
    note,
    now,
    sessionId
  );

  return {
    ...rowToVisit(existingRow),
    visitorName: name,
    visitorNote: note,
    lastSeenAt: now,
  };
}

export function clearVisits(): void {
  const db = getDb();
  db.prepare(`DELETE FROM visits`).run();
}
