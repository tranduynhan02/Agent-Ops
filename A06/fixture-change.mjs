import { readFile, writeFile } from "node:fs/promises";

export async function changeFixture(path, approved) {
  if (approved !== true) throw new Error("Human approval is required.");
  const fixture = JSON.parse(await readFile(path, "utf8"));
  const oldConfig = "CI job uses actions/setup-node with node-version: 18";
  if (fixture.config !== oldConfig) throw new Error("Unexpected fixture; no change applied.");
  fixture.config = "CI job uses actions/setup-node with node-version: 20";
  await writeFile(path, JSON.stringify(fixture, null, 2) + "\n");
  return { changed: true, config: fixture.config };
}
