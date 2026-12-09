// Minimal D1-compatible adapter over node:sqlite, for local tests only.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
export function memoryD1(migrationFile) {
  const db = new DatabaseSync(':memory:');
  for (const f of [].concat(migrationFile)) db.exec(readFileSync(f, 'utf8'));
  const prep = (sql) => {
    const run = (args) => {
      const stmt = db.prepare(sql);
      const isRead = /^\s*(SELECT|WITH)/i.test(sql) || /RETURNING/i.test(sql);
      const rows = isRead ? stmt.all(...args) : null;
      if (!isRead) { const info = stmt.run(...args); return { results: [], meta: { changes: info.changes } }; }
      return { results: rows, meta: { changes: rows.length } };
    };
    return {
      bind: (...args) => ({
        first: async () => run(args).results[0] ?? null,
        all: async () => run(args),
        run: async () => run(args),
      }),
    };
  };
  return {
    prepare: (sql) => prep(sql),
    batch: async (stmts) => Promise.all(stmts.map(async (s) => { return s.run(); })),
  };
}
