// Minimal D1 stand-in on top of node:sqlite, for testing the Pages Functions.
import { DatabaseSync } from 'node:sqlite';

type Val = string | number | null;

class Stmt {
  constructor(private db: DatabaseSync, public sql: string, public params: Val[] = []) {}
  bind(...p: Val[]) {
    return new Stmt(this.db, this.sql, p);
  }
  async first<T>() {
    return (this.db.prepare(this.sql).get(...this.params) as T) ?? null;
  }
  async all<T>() {
    return { results: this.db.prepare(this.sql).all(...this.params) as T[], success: true };
  }
  async run() {
    const r = this.db.prepare(this.sql).run(...this.params);
    return { success: true, meta: { changes: Number(r.changes) } };
  }
  runSync() {
    return this.db.prepare(this.sql).all(...this.params);
  }
}

export function makeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  return {
    raw: db,
    prepare: (sql: string) => new Stmt(db, sql),
    async batch(stmts: Stmt[]) {
      db.exec('BEGIN');
      try {
        const out = stmts.map((s) => ({ results: s.runSync(), success: true }));
        db.exec('COMMIT');
        return out;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
