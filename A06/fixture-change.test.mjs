import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { changeFixture } from "./fixture-change.mjs";

test("fixture change requires explicit approval and an expected prior state", async () => {
  const dir = await mkdtemp(join(tmpdir(), "aim-human-test-"));
  try {
    const path = join(dir, "ci.json");
    const original = { config: "CI job uses actions/setup-node with node-version: 18" };
    await writeFile(path, JSON.stringify(original));
    await assert.rejects(changeFixture(path, false), /approval/);
    assert.deepEqual(JSON.parse(await readFile(path, "utf8")), original);
    await changeFixture(path, true);
    assert.match(JSON.parse(await readFile(path, "utf8")).config, /node-version: 20/);
    await assert.rejects(changeFixture(path, true), /Unexpected fixture/);
  } finally {
    await rm(dir, { recursive: true });
  }
});
