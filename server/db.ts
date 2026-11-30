import fs from 'fs';
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR =
  process.env.DATA_DIR?.trim() ||
  (process.env.VERCEL ? '/tmp/.data' : path.resolve(__dirname, '..', '.data'));
const DB_PATH = path.join(DATA_DIR, 'mathripay.db');

let dbInstance: DatabaseSync | null = null;

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'Pelajar SMA',
      password_hash TEXT NOT NULL,
      signup_ip TEXT NOT NULL DEFAULT '',
      signup_device TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      last_login_at TEXT NOT NULL,
      progress_json TEXT NOT NULL,
      bookmarks_json TEXT NOT NULL DEFAULT '[]',
      saved_plots_json TEXT NOT NULL DEFAULT '[]',
      notes_json TEXT NOT NULL DEFAULT '{}',
      email_verified INTEGER NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_users_created ON users(created_at DESC);

    CREATE TABLE IF NOT EXISTS email_otps (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      purpose TEXT NOT NULL DEFAULT 'signup',
      name TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'Pelajar SMA',
      password_hash TEXT NOT NULL DEFAULT '',
      otp_hash TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(email, purpose, created_at DESC);

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL UNIQUE,
      visitor_name TEXT NOT NULL DEFAULT '',
      visitor_note TEXT NOT NULL DEFAULT '',
      ip TEXT NOT NULL,
      browser TEXT NOT NULL,
      os TEXT NOT NULL,
      device TEXT NOT NULL,
      language TEXT NOT NULL,
      timezone TEXT NOT NULL,
      screen TEXT NOT NULL,
      referrer TEXT NOT NULL,
      path TEXT NOT NULL,
      pages_visited_json TEXT NOT NULL,
      hit_count INTEGER NOT NULL DEFAULT 1,
      auth_user_id TEXT NOT NULL DEFAULT '',
      auth_email TEXT NOT NULL DEFAULT '',
      auth_role TEXT NOT NULL DEFAULT '',
      first_seen_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_visits_last_seen ON visits(last_seen_at DESC);

    CREATE TABLE IF NOT EXISTS auth_events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Pelajar SMA',
      provider TEXT NOT NULL DEFAULT 'email',
      event_type TEXT NOT NULL DEFAULT 'login',
      ip TEXT NOT NULL DEFAULT '',
      device TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_auth_events_created ON auth_events(created_at DESC);

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_orders (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      product_title TEXT NOT NULL,
      category TEXT NOT NULL,
      buyer_name TEXT NOT NULL,
      buyer_email TEXT NOT NULL,
      buyer_whatsapp TEXT NOT NULL DEFAULT '',
      company_name TEXT NOT NULL DEFAULT '',
      amount_idr INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      gateway_provider TEXT NOT NULL,
      gateway_ref TEXT NOT NULL DEFAULT '',
      checkout_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      paid_at TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_payment_orders_created ON payment_orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_payment_orders_email ON payment_orders(buyer_email);

    CREATE TABLE IF NOT EXISTS affiliate_clicks (
      id TEXT PRIMARY KEY,
      item_id TEXT NOT NULL,
      source_path TEXT NOT NULL DEFAULT '/',
      referrer TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_item ON affiliate_clicks(item_id);
  `);

  // Ensure new columns exist if migrating an earlier DB
  const cols = db.prepare(`PRAGMA table_info(users)`).all() as { name: string }[];
  const names = new Set(cols.map((c) => c.name));
  if (!names.has('signup_ip')) {
    db.exec(`ALTER TABLE users ADD COLUMN signup_ip TEXT NOT NULL DEFAULT '';`);
  }
  if (!names.has('signup_device')) {
    db.exec(`ALTER TABLE users ADD COLUMN signup_device TEXT NOT NULL DEFAULT '';`);
  }
  if (!names.has('email_verified')) {
    db.exec(`ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0;`);
  }
  if (!names.has('phone')) {
    db.exec(`ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT '';`);
  }
  db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone ON users(phone) WHERE phone <> '';`);

  const visitCols = db.prepare(`PRAGMA table_info(visits)`).all() as { name: string }[];
  const visitNames = new Set(visitCols.map((c) => c.name));
  if (!visitNames.has('auth_user_id')) {
    db.exec(`ALTER TABLE visits ADD COLUMN auth_user_id TEXT NOT NULL DEFAULT '';`);
  }
  if (!visitNames.has('auth_email')) {
    db.exec(`ALTER TABLE visits ADD COLUMN auth_email TEXT NOT NULL DEFAULT '';`);
  }
  if (!visitNames.has('auth_role')) {
    db.exec(`ALTER TABLE visits ADD COLUMN auth_role TEXT NOT NULL DEFAULT '';`);
  }
}

function migrateLegacyJsonIfNeeded(db: DatabaseSync) {
  const usersJson = path.join(DATA_DIR, 'users.json');
  const sessionsJson = path.join(DATA_DIR, 'sessions.json');
  const visitsJson = path.join(DATA_DIR, 'visits.json');

  const userCountRow = db.prepare(`SELECT COUNT(*) AS cnt FROM users`).get() as { cnt: number };
  if (userCountRow.cnt === 0 && fs.existsSync(usersJson)) {
    try {
      const list = JSON.parse(fs.readFileSync(usersJson, 'utf-8'));
      if (Array.isArray(list) && list.length > 0) {
        const stmt = db.prepare(`
          INSERT OR IGNORE INTO users (
            id, name, email, role, password_hash, signup_ip, signup_device,
            created_at, last_login_at, progress_json, bookmarks_json, saved_plots_json, notes_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        db.exec('BEGIN');
        for (const u of list) {
          stmt.run(
            String(u.id),
            String(u.name || 'Pengguna'),
            String(u.email || '').toLowerCase(),
            String(u.role || 'Pelajar SMA'),
            String(u.passwordHash || ''),
            String(u.signupIp || ''),
            String(u.signupDevice || ''),
            String(u.createdAt || new Date().toISOString()),
            String(u.lastLoginAt || new Date().toISOString()),
            JSON.stringify(u.progress || {}),
            JSON.stringify(u.bookmarks || []),
            JSON.stringify(u.savedPlots || []),
            JSON.stringify(u.notes || {})
          );
        }
        db.exec('COMMIT');
      }
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore
      }
    }
  }

  const sessCountRow = db.prepare(`SELECT COUNT(*) AS cnt FROM sessions`).get() as { cnt: number };
  if (sessCountRow.cnt === 0 && fs.existsSync(sessionsJson)) {
    try {
      const list = JSON.parse(fs.readFileSync(sessionsJson, 'utf-8'));
      if (Array.isArray(list) && list.length > 0) {
        const stmt = db.prepare(`
          INSERT OR IGNORE INTO sessions (token, user_id, created_at, expires_at)
          VALUES (?, ?, ?, ?)
        `);
        db.exec('BEGIN');
        for (const s of list) {
          stmt.run(String(s.token), String(s.userId), String(s.createdAt), String(s.expiresAt));
        }
        db.exec('COMMIT');
      }
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore
      }
    }
  }

  const visitCountRow = db.prepare(`SELECT COUNT(*) AS cnt FROM visits`).get() as { cnt: number };
  if (visitCountRow.cnt === 0 && fs.existsSync(visitsJson)) {
    try {
      const list = JSON.parse(fs.readFileSync(visitsJson, 'utf-8'));
      if (Array.isArray(list) && list.length > 0) {
        const stmt = db.prepare(`
          INSERT OR IGNORE INTO visits (
            id, session_id, visitor_name, visitor_note, ip, browser, os, device,
            language, timezone, screen, referrer, path, pages_visited_json,
            hit_count, first_seen_at, last_seen_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        db.exec('BEGIN');
        for (const v of list) {
          stmt.run(
            String(v.id),
            String(v.sessionId),
            String(v.visitorName || ''),
            String(v.visitorNote || ''),
            String(v.ip || 'Tidak tersedia'),
            String(v.browser || 'Lainnya'),
            String(v.os || 'Tidak diketahui'),
            String(v.device || 'Desktop'),
            String(v.language || 'id'),
            String(v.timezone || 'UTC'),
            String(v.screen || '—'),
            String(v.referrer || 'Langsung'),
            String(v.path || '/'),
            JSON.stringify(Array.isArray(v.pagesVisited) ? v.pagesVisited : ['/']),
            Number(v.hitCount) || 1,
            String(v.firstSeenAt || new Date().toISOString()),
            String(v.lastSeenAt || new Date().toISOString())
          );
        }
        db.exec('COMMIT');
      }
    } catch {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore
      }
    }
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  dbInstance = new DatabaseSync(DB_PATH);
  initSchema(dbInstance);
  migrateLegacyJsonIfNeeded(dbInstance);
  return dbInstance;
}

export function getSiteSetting(key: string): string {
  try {
    const db = getDb();
    const row = db.prepare(`SELECT value FROM site_settings WHERE key = ?`).get(key) as
      | { value: string }
      | undefined;
    return row?.value ?? '';
  } catch {
    return '';
  }
}

export function setSiteSetting(key: string, value: string): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, value, now);
}

export interface PaymentOrderRow {
  id: string;
  productId: string;
  productTitle: string;
  category: string;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  companyName: string;
  amountIdr: number;
  paymentMethod: string;
  gatewayProvider: string;
  gatewayRef: string;
  checkoutUrl: string;
  status: 'pending' | 'paid' | 'expired' | 'cancelled';
  notes: string;
  createdAt: string;
  paidAt: string;
}

function mapOrderRow(r: Record<string, unknown>): PaymentOrderRow {
  return {
    id: String(r.id),
    productId: String(r.product_id),
    productTitle: String(r.product_title),
    category: String(r.category),
    buyerName: String(r.buyer_name),
    buyerEmail: String(r.buyer_email),
    buyerWhatsapp: String(r.buyer_whatsapp || ''),
    companyName: String(r.company_name || ''),
    amountIdr: Number(r.amount_idr) || 0,
    paymentMethod: String(r.payment_method),
    gatewayProvider: String(r.gateway_provider),
    gatewayRef: String(r.gateway_ref || ''),
    checkoutUrl: String(r.checkout_url || ''),
    status: (r.status as PaymentOrderRow['status']) || 'pending',
    notes: String(r.notes || ''),
    createdAt: String(r.created_at),
    paidAt: String(r.paid_at || ''),
  };
}

export function createPaymentOrder(order: PaymentOrderRow): PaymentOrderRow {
  const db = getDb();
  db.prepare(`
    INSERT INTO payment_orders (
      id, product_id, product_title, category, buyer_name, buyer_email, buyer_whatsapp,
      company_name, amount_idr, payment_method, gateway_provider, gateway_ref,
      checkout_url, status, notes, created_at, paid_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    order.id,
    order.productId,
    order.productTitle,
    order.category,
    order.buyerName,
    order.buyerEmail.toLowerCase(),
    order.buyerWhatsapp,
    order.companyName,
    order.amountIdr,
    order.paymentMethod,
    order.gatewayProvider,
    order.gatewayRef,
    order.checkoutUrl,
    order.status,
    order.notes,
    order.createdAt,
    order.paidAt
  );
  return order;
}

export function getPaymentOrderById(id: string): PaymentOrderRow | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM payment_orders WHERE id = ?`).get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapOrderRow(row) : null;
}

export function listPaymentOrders(limit = 200): PaymentOrderRow[] {
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT ?`)
    .all(limit) as Record<string, unknown>[];
  return rows.map(mapOrderRow);
}

export function updatePaymentOrderStatus(
  id: string,
  status: PaymentOrderRow['status'],
  extra?: { gatewayRef?: string; checkoutUrl?: string; notes?: string }
): PaymentOrderRow | null {
  const db = getDb();
  const existing = getPaymentOrderById(id);
  if (!existing) return null;
  const paidAt = status === 'paid' ? existing.paidAt || new Date().toISOString() : existing.paidAt;
  const gatewayRef = extra?.gatewayRef !== undefined ? extra.gatewayRef : existing.gatewayRef;
  const checkoutUrl = extra?.checkoutUrl !== undefined ? extra.checkoutUrl : existing.checkoutUrl;
  const notes = extra?.notes !== undefined ? extra.notes : existing.notes;
  db.prepare(`
    UPDATE payment_orders
    SET status = ?, gateway_ref = ?, checkout_url = ?, notes = ?, paid_at = ?
    WHERE id = ?
  `).run(status, gatewayRef, checkoutUrl, notes, paidAt, id);
  return getPaymentOrderById(id);
}

export function hasPaidProOrder(email: string): boolean {
  if (!email) return false;
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id FROM payment_orders WHERE lower(buyer_email) = lower(?) AND status = 'paid' AND category = 'pro_plan' LIMIT 1`
    )
    .get(email) as { id: string } | undefined;
  return Boolean(row);
}

export function recordAffiliateClick(itemId: string, sourcePath: string, referrer = ''): void {
  const db = getDb();
  const id = `aff-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  db.prepare(`
    INSERT INTO affiliate_clicks (id, item_id, source_path, referrer, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, itemId, sourcePath.slice(0, 120), referrer.slice(0, 200), new Date().toISOString());
}

export function getAffiliateClickSummary(): { totalClicks: number; byItem: Record<string, number> } {
  const db = getDb();
  const rows = db
    .prepare(`SELECT item_id, COUNT(*) AS cnt FROM affiliate_clicks GROUP BY item_id`)
    .all() as { item_id: string; cnt: number }[];
  const byItem: Record<string, number> = {};
  let totalClicks = 0;
  for (const r of rows) {
    byItem[r.item_id] = Number(r.cnt) || 0;
    totalClicks += Number(r.cnt) || 0;
  }
  return { totalClicks, byItem };
}


