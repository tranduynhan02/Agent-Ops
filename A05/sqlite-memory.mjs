import { DatabaseSync } from "node:sqlite";

export function openFixtureMemory(path, scope) {
  if (!["user-a", "user-b"].includes(scope)) throw new Error("Unknown synthetic user.");
  const db = new DatabaseSync(path);
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS fixture_memory (
      scope TEXT NOT NULL CHECK(scope IN ('user-a', 'user-b')),
      key TEXT NOT NULL CHECK(key = 'ci_runtime'),
      value TEXT NOT NULL CHECK(value IN ('node18', 'node20')),
      source TEXT NOT NULL CHECK(source = 'synthetic-ci'),
      date TEXT NOT NULL CHECK(length(date) = 10),
      PRIMARY KEY (scope, key)
    )`);
  } catch (error) {
    db.close();
    throw error;
  }
  return {
    read() {
      return db.prepare("SELECT scope, key, value, source, date FROM fixture_memory WHERE scope = ? AND key = 'ci_runtime'").get(scope) ?? null;
    },
    update(value) {
      if (!["node18", "node20"].includes(value)) throw new Error("Use node18 or node20 for the synthetic fixture.");
      const date = new Date().toISOString().slice(0, 10);
      db.prepare(`INSERT INTO fixture_memory (scope, key, value, source, date)
        VALUES (?, 'ci_runtime', ?, 'synthetic-ci', ?)
        ON CONFLICT(scope, key) DO UPDATE SET value = excluded.value, source = excluded.source, date = excluded.date`)
        .run(scope, value, date);
      return this.read();
    },
    close() { db.close(); }
  };
}
