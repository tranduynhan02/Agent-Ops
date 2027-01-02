import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { memoryStore } from "./memory.mjs";

test("memory updates within scope, persists across instances and rejects arbitrary content", async () => {
  const dir = await mkdtemp(join(tmpdir(), "aim-memory-test-"));
  try {
    const path = join(dir, "memory.json");
    await writeFile(path, "[]");
    const a = memoryStore(path, "tenant-a");
    const b = memoryStore(path, "tenant-b");
    await a.update("node18", "synthetic-ci", "2027-01-02");
    assert.equal(await b.read(), null);
    await a.update("node20", "synthetic-ci", "2027-01-02");
    await b.update("node18", "synthetic-ci", "2027-01-02");
    assert.equal((await memoryStore(path, "tenant-a").read()).value, "node20");
    const restored = execFileSync(process.execPath, [
      "--input-type=module", "-e",
      "const {memoryStore} = await import(process.argv[1]); console.log(JSON.stringify(await memoryStore(process.argv[2], 'tenant-a').read()));",
      new URL("./memory.mjs", import.meta.url).href, path
    ], { encoding: "utf8" });
    assert.equal(JSON.parse(restored).value, "node20");
    assert.equal(JSON.parse(await readFile(path, "utf8")).length, 2);
    await assert.rejects(a.update("secret-example", "synthetic-ci", "2027-01-02"), /allowed synthetic/);
    await assert.rejects(a.update("node20", "untrusted", "2027-01-02"), /allowed synthetic/);
    assert.throws(() => memoryStore(path, "unknown"), /scope/);
    await writeFile(path, JSON.stringify([{ scope: "tenant-a", key: "ci_runtime", value: "node20", source: "synthetic-ci", date: "2027-01-02", extra: "unexpected" }]));
    await assert.rejects(a.read(), /Invalid memory store/);
  } finally {
    await rm(dir, { recursive: true });
  }
});
