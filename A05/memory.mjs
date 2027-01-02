import { readFile, writeFile } from "node:fs/promises";

const scopes = ["tenant-a", "tenant-b"];
const values = ["node18", "node20"];
const sources = ["synthetic-ci"];

export function memoryStore(path, scope) {
  if (!scopes.includes(scope)) throw new Error("Unknown synthetic scope.");
  async function load() {
    const records = JSON.parse(await readFile(path, "utf8"));
    if (!Array.isArray(records) || records.some((r) =>
      !r || typeof r !== "object" || Object.keys(r).sort().join(",") !== "date,key,scope,source,value" ||
      !scopes.includes(r.scope) || r.key !== "ci_runtime" || !values.includes(r.value) ||
      !sources.includes(r.source) || typeof r.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) ||
      new Set(records.map((r) => `${r.scope}:${r.key}`)).size !== records.length) {
      throw new Error("Invalid memory store.");
    }
    return records;
  }
  return {
    async read() {
      const records = await load();
      return records.find((r) => r.scope === scope && r.key === "ci_runtime") ?? null;
    },
    async update(value, source, date) {
      if (!values.includes(value) || !sources.includes(source) ||
          typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new Error("Use an allowed synthetic value and source, and YYYY-MM-DD date.");
      }
      const records = await load();
      const record = { scope, key: "ci_runtime", value, source, date };
      const index = records.findIndex((r) => r.scope === scope && r.key === record.key);
      if (index < 0) records.push(record);
      else records[index] = record;
      await writeFile(path, JSON.stringify(records, null, 2) + "\n");
      return record;
    }
  };
}
