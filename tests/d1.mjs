import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  const migrations = new URL('../drizzle/', import.meta.url);
  for (const name of readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
    sqlite.exec(readFileSync(new URL(name, migrations), 'utf8'));
  }

  // Match the D1 methods the Worker uses, with SQLite enforcing the real migrations.
  function prepare(sql, values = []) {
    const statement = sqlite.prepare(sql);
    return {
      bind(...params) { return prepare(sql, params); },
      first() { return statement.get(...values) || null; },
      run() { return {results: [], meta: {changes: statement.run(...values).changes}}; },
      all() { return {results: statement.all(...values)}; }
    };
  }

  const DB = {
    prepare,
    batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = statements.map(statement => statement.all());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    }
  };
  return {DB, sqlite};
}
