import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { openFixtureMemory } from "./sqlite-memory.mjs";

test("SQLite memory survives a new process, updates per user and rejects unapproved data", async () => {
  const dir = await mkdtemp(join(tmpdir(), "aim-sqlite-memory-test-"));
  const path = join(dir, "memory.sqlite");
  try {
    const a = openFixtureMemory(path, "user-a");
    const b = openFixtureMemory(path, "user-b");
    try {
      a.update("node18");
      assert.equal(b.read(), null);
      a.update("node20");
      b.update("node18");
      assert.throws(() => a.update("secret-example"), /node18 or node20/);
      assert.throws(() => openFixtureMemory(path, "unknown"), /synthetic user/);
    } finally {
      a.close();
      b.close();
    }
    const restored = execFileSync(process.execPath, [
      "--input-type=module", "-e",
      "const {openFixtureMemory}=await import(process.argv[1]); const s=openFixtureMemory(process.argv[2], 'user-a'); console.log(JSON.stringify(s.read())); s.close();",
      new URL("./sqlite-memory.mjs", import.meta.url).href, path
    ], { encoding: "utf8" });
    const record = JSON.parse(restored);
    assert.equal(record.value, "node20");
    assert.equal(record.source, "synthetic-ci");
    assert.match(record.date, /^\d{4}-\d{2}-\d{2}$/);
    const db = new DatabaseSync(path);
    try {
      assert.equal(db.prepare("SELECT count(*) AS count FROM fixture_memory").get().count, 2);
      assert.equal(db.prepare("SELECT value FROM fixture_memory WHERE scope = 'user-b'").get().value, "node18");
      assert.throws(() => db.prepare("INSERT INTO fixture_memory VALUES ('user-a','other','secret','synthetic-ci','2027-01-02')").run());
    } finally {
      db.close();
    }
  } finally {
    await rm(dir, { recursive: true });
  }
});
