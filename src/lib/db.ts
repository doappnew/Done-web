import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { randomBytes, scryptSync } from "node:crypto";
import { SERVICES_SEED, PROJECTS_SEED, SETTINGS_DEFAULTS } from "./seed-data";

declare global {
  // eslint-disable-next-line no-var
  var __dwPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __dwReady: Promise<void> | undefined;
}

function createPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL est manquante. Voir .env.example.");
  }
  const ssl = process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined;
  return new Pool({ connectionString: url, ssl, max: 8, idleTimeoutMillis: 30_000 });
}

export function pool(): Pool {
  if (!globalThis.__dwPool) globalThis.__dwPool = createPool();
  return globalThis.__dwPool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS content (
  key text PRIMARY KEY,
  fr text NOT NULL DEFAULT '',
  en text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,              -- 'attachment' | 'image'
  original_name text NOT NULL,
  mime text NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL,
  is_public boolean NOT NULL DEFAULT false,
  request_id integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS services (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  position integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  illustration text NOT NULL DEFAULT 'web',
  image_file_id uuid,
  fr jsonb NOT NULL,
  en jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS projects (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'in_development',   -- finished | in_development | prototype
  url text NOT NULL DEFAULT '',
  illustration text NOT NULL DEFAULT 'learning-local',
  image_file_id uuid,
  tech jsonb NOT NULL DEFAULT '[]'::jsonb,
  fr jsonb NOT NULL,
  en jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS testimonials (
  id serial PRIMARY KEY,
  author text NOT NULL,
  role text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  quote_fr text NOT NULL DEFAULT '',
  quote_en text NOT NULL DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS review_invites (
  id serial PRIMARY KEY,
  token text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  lang text NOT NULL DEFAULT 'fr',
  status text NOT NULL DEFAULT 'created',
  sent_at timestamptz,
  submitted_at timestamptz,
  testimonial_id integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS rating integer;
ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS invite_id integer;
CREATE TABLE IF NOT EXISTS page_views (
  id bigserial PRIMARY KEY,
  day date NOT NULL,
  visitor text NOT NULL,
  path text NOT NULL,
  lang text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'direct',
  device text NOT NULL DEFAULT 'desktop',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS page_views_day_idx ON page_views(day);
CREATE TABLE IF NOT EXISTS manual_receipts (
  id serial PRIMARY KEY,
  number text UNIQUE NOT NULL,
  project_ref text NOT NULL DEFAULT '',
  client_name text NOT NULL,
  client_phone text NOT NULL DEFAULT '',
  client_email text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  currency text NOT NULL DEFAULT 'XOF',
  total numeric(14,2) NOT NULL DEFAULT 0,
  prior_paid numeric(14,2) NOT NULL DEFAULT 0,
  paid numeric(14,2) NOT NULL DEFAULT 0,
  method text NOT NULL DEFAULT '',
  tx_ref text NOT NULL DEFAULT '',
  paid_on date NOT NULL DEFAULT CURRENT_DATE,
  notes text NOT NULL DEFAULT '',
  lang text NOT NULL DEFAULT 'fr',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS quote_requests (
  id serial PRIMARY KEY,
  reference text UNIQUE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  country text NOT NULL,
  company text NOT NULL DEFAULT '',
  service text NOT NULL,
  description text NOT NULL,
  budget text NOT NULL DEFAULT '',
  currency text NOT NULL DEFAULT '',
  deadline text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new',
  lang text NOT NULL DEFAULT 'fr',
  ip_hash text NOT NULL DEFAULT '',
  consent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quote_requests_status_idx ON quote_requests(status);
CREATE INDEX IF NOT EXISTS quote_requests_created_idx ON quote_requests(created_at DESC);
CREATE TABLE IF NOT EXISTS request_notes (
  id serial PRIMARY KEY,
  request_id integer NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contact_messages (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  lang text NOT NULL DEFAULT 'fr',
  ip_hash text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_users (
  id serial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  csrf text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS rate_events (
  id bigserial PRIMARY KEY,
  bucket text NOT NULL,
  key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_lookup ON rate_events(bucket, key, created_at);
CREATE TABLE IF NOT EXISTS outbox (
  id serial PRIMARY KEY,
  to_email text NOT NULL,
  subject text NOT NULL,
  html text NOT NULL,
  text_body text NOT NULL DEFAULT '',
  reply_to text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',   -- pending | sent | failed | not_configured
  error text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);
CREATE TABLE IF NOT EXISTS customers (
  id serial PRIMARY KEY,
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS customer_tokens (
  token_hash text PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  kind text NOT NULL,                       -- access (réutilisable) | login (usage unique)
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS customer_sessions (
  token_hash text PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS customer_id integer REFERENCES customers(id) ON DELETE SET NULL;
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS quote_amount numeric(14,2);
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS quote_currency text NOT NULL DEFAULT 'XOF';
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS quote_message text NOT NULL DEFAULT '';
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS quote_sent_at timestamptz;
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS quote_decision text NOT NULL DEFAULT '';   -- '' | accepted | declined
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS decided_at timestamptz;
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT '';   -- '' | declared | rejected | confirmed
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS payer_name text NOT NULL DEFAULT '';
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS payer_txid text NOT NULL DEFAULT '';
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS payment_method text NOT NULL DEFAULT '';
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS payment_declared_at timestamptz;
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS payment_confirmed_at timestamptz;
ALTER TABLE quote_requests ADD COLUMN IF NOT EXISTS quote_deposit_percent integer NOT NULL DEFAULT 50;
CREATE TABLE IF NOT EXISTS request_payments (
  id serial PRIMARY KEY,
  request_id integer NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  tranche text NOT NULL,                       -- deposit | balance
  amount numeric(14,2) NOT NULL,
  currency text NOT NULL,
  status text NOT NULL DEFAULT 'due',          -- due | declared | rejected | confirmed
  payer_name text NOT NULL DEFAULT '',
  payer_txid text NOT NULL DEFAULT '',
  method text NOT NULL DEFAULT '',
  declared_at timestamptz,
  confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, tranche)
);
ALTER TABLE files ADD COLUMN IF NOT EXISTS payment_id integer;
UPDATE quote_requests SET quote_deposit_percent = 100
  WHERE payment_status <> '' AND NOT EXISTS (SELECT 1 FROM request_payments p WHERE p.request_id = quote_requests.id);
INSERT INTO request_payments(request_id, tranche, amount, currency, status, payer_name, payer_txid, method, declared_at, confirmed_at)
  SELECT id, 'deposit', ROUND(quote_amount * quote_deposit_percent / 100.0, CASE WHEN quote_currency IN ('XOF','XAF') THEN 0 ELSE 2 END),
         quote_currency, CASE payment_status WHEN 'confirmed' THEN 'confirmed' WHEN 'declared' THEN 'declared' WHEN 'rejected' THEN 'rejected' ELSE 'due' END,
         payer_name, payer_txid, payment_method, payment_declared_at, payment_confirmed_at
    FROM quote_requests q
   WHERE quote_amount IS NOT NULL AND quote_decision = 'accepted'
     AND NOT EXISTS (SELECT 1 FROM request_payments p WHERE p.request_id = q.id)
  ON CONFLICT DO NOTHING;
UPDATE files f SET payment_id = p.id FROM request_payments p
  WHERE f.kind = 'payment_proof' AND f.payment_id IS NULL AND f.request_id = p.request_id AND p.tranche = 'deposit';
CREATE INDEX IF NOT EXISTS quote_requests_customer_idx ON quote_requests(customer_id);
CREATE TABLE IF NOT EXISTS activity (
  id bigserial PRIMARY KEY,
  kind text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
`;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

async function bootstrap(): Promise<void> {
  const client = await pool().connect();
  try {
    await client.query("SELECT pg_advisory_lock(727401)");
    await client.query(SCHEMA);

    // Réglages par défaut (n'écrase jamais une valeur existante)
    for (const [key, value] of Object.entries(SETTINGS_DEFAULTS)) {
      await client.query(
        "INSERT INTO settings(key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
        [key, value]
      );
    }

    // Prestations et projets : semés uniquement à la première installation
    const seeded = await client.query("SELECT value FROM settings WHERE key = 'seeded_v1'");
    if (seeded.rowCount === 0) {
      for (const [i, s] of SERVICES_SEED.entries()) {
        await client.query(
          `INSERT INTO services(slug, position, active, illustration, fr, en)
           VALUES ($1,$2,true,$3,$4,$5) ON CONFLICT (slug) DO NOTHING`,
          [s.slug, i + 1, s.slug, JSON.stringify(s.fr), JSON.stringify(s.en)]
        );
      }
      for (const [i, p] of PROJECTS_SEED.entries()) {
        await client.query(
          `INSERT INTO projects(slug, name, position, published, status, url, illustration, tech, fr, en)
           VALUES ($1,$2,$3,true,$4,'',$5,'[]'::jsonb,$6,$7) ON CONFLICT (slug) DO NOTHING`,
          [p.slug, p.name, i + 1, p.status, p.slug, JSON.stringify(p.fr), JSON.stringify(p.en)]
        );
      }
      await client.query("INSERT INTO settings(key, value) VALUES ('seeded_v1', 'true') ON CONFLICT DO NOTHING");
    }

    // Compte administrateur initial (uniquement s'il n'existe aucun administrateur)
    const admins = await client.query("SELECT 1 FROM admin_users LIMIT 1");
    if (admins.rowCount === 0) {
      const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
      const password = process.env.ADMIN_PASSWORD;
      if (email && password && password.length >= 12) {
        await client.query("INSERT INTO admin_users(email, password_hash) VALUES ($1, $2)", [
          email,
          hashPassword(password),
        ]);
        console.log(`[done-web] Compte administrateur créé pour ${email}`);
      } else {
        console.warn(
          "[done-web] Aucun administrateur : définissez ADMIN_EMAIL et ADMIN_PASSWORD (12 caractères minimum)."
        );
      }
    }
  } finally {
    try {
      await client.query("SELECT pg_advisory_unlock(727401)");
    } catch {
      /* ignore */
    }
    client.release();
  }
}

export function ready(): Promise<void> {
  if (!globalThis.__dwReady) {
    globalThis.__dwReady = bootstrap().catch((err) => {
      globalThis.__dwReady = undefined;
      throw err;
    });
  }
  return globalThis.__dwReady;
}

export async function q<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  await ready();
  const res = await pool().query<T>(text, params);
  return res.rows;
}

export async function q1<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await q<T>(text, params);
  return rows[0] ?? null;
}

export async function logActivity(kind: string, text: string): Promise<void> {
  try {
    await q("INSERT INTO activity(kind, text) VALUES ($1, $2)", [kind, text.slice(0, 300)]);
  } catch (e) {
    console.error("[done-web] activity log failed", e);
  }
}

// ───────── Petit cache mémoire (TTL court) pour les contenus publics ─────────
type CacheEntry = { at: number; value: unknown };
const cache: Map<string, CacheEntry> = ((globalThis as { __dwCache?: Map<string, CacheEntry> }).__dwCache ??=
  new Map());

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}

export function invalidateCache(): void {
  cache.clear();
}
