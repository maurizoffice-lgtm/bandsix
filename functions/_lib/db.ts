// Database schema, applied automatically: each migration runs once, in order.
// Never edit a migration that has shipped; add a new one at the end instead.

export const MIGRATIONS: string[][] = [
  // 1: accounts, sessions, mail tokens, rate limits, synced progress
  [
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      email_verified INTEGER NOT NULL DEFAULT 0,
      password_hash TEXT,
      google_sub TEXT UNIQUE,
      created_at INTEGER NOT NULL,
      last_login_at INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      id_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      last_seen INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      user_agent TEXT
    )`,
    `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
    `CREATE TABLE IF NOT EXISTS email_tokens (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used_at INTEGER
    )`,
    `CREATE INDEX IF NOT EXISTS email_tokens_user ON email_tokens(user_id, kind)`,
    `CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      window_start INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS progress (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      k TEXT NOT NULL,
      v TEXT NOT NULL,
      deleted INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (user_id, k)
    )`,
    `CREATE INDEX IF NOT EXISTS progress_updated ON progress(user_id, updated_at)`,
  ],
  // 2: purchases (passes, add-ons, extensions) and voucher redemptions
  [
    `CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exam TEXT NOT NULL,
      product TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      source TEXT NOT NULL,
      ref TEXT
    )`,
    `CREATE INDEX IF NOT EXISTS purchases_user ON purchases(user_id, exam, created_at)`,
    `CREATE UNIQUE INDEX IF NOT EXISTS purchases_ref ON purchases(source, ref) WHERE ref IS NOT NULL`,
  ],
  // 3: AI calls, counted per pass period (training) and per mock test
  [
    `CREATE TABLE IF NOT EXISTS ai_calls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exam TEXT NOT NULL,
      bucket TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS ai_calls_user ON ai_calls(user_id, exam, bucket, created_at)`,
  ],
  // 4: when the person confirmed being at least 18 (Prepvio is 18+)
  [`ALTER TABLE users ADD COLUMN adult_confirmed_at INTEGER`],
  // 5: tokens per AI call, to see what one grading really costs (no content is stored)
  [`ALTER TABLE ai_calls ADD COLUMN in_tokens INTEGER`, `ALTER TABLE ai_calls ADD COLUMN out_tokens INTEGER`],
  // 6: account page: display name and consent to news mails (off by default)
  [`ALTER TABLE users ADD COLUMN name TEXT`, `ALTER TABLE users ADD COLUMN news_opt_in INTEGER NOT NULL DEFAULT 0`],
  // 7: a log of every mail sent and voucher code names (for the back office)
  [
    `CREATE TABLE IF NOT EXISTS mail_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      to_addr TEXT NOT NULL,
      kind TEXT NOT NULL,
      subject TEXT NOT NULL,
      ok INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS mail_log_user ON mail_log(user_id, created_at)`,
    `ALTER TABLE purchases ADD COLUMN code TEXT`,
  ],
];

let ready: Promise<void> | null = null;

/** Brings the database to the newest schema (once per worker instance). */
export function migrate(db: D1Database): Promise<void> {
  if (!ready) {
    ready = run(db).catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

async function run(db: D1Database): Promise<void> {
  await db.prepare('CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)').run();
  const row = await db.prepare('SELECT MAX(version) AS v FROM schema_version').first<{ v: number | null }>();
  let v = row?.v ?? 0;
  while (v < MIGRATIONS.length) {
    const stmts = MIGRATIONS[v].map((sql) => db.prepare(sql));
    stmts.push(db.prepare('INSERT INTO schema_version (version) VALUES (?)').bind(v + 1));
    await db.batch(stmts);
    v++;
  }
}

/** For tests only. */
export function resetMigrationState() {
  ready = null;
}
