import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { advance, loadState, newState, saveState } from "./state.mjs";

const execute = promisify(execFile);
const [action, path] = process.argv.slice(2);
if (!["start", "resume"].includes(action) || !path) {
  throw new Error("Usage: node A02\\run.mjs start|resume <checkpoint-file>");
}

let state;
if (action === "start") {
  state = newState();
  await saveState(path, state, true);
} else {
  state = await loadState(path);
}

const completed = await advance(state, async () => {
  const { stdout } = await execute(process.execPath, [fileURLToPath(new URL("../A01/run.mjs", import.meta.url))], {
    timeout: 75000,
    maxBuffer: 1024 * 1024
  });
  return JSON.parse(stdout);
});
if (completed !== "already_done") await saveState(path, state);
console.log(JSON.stringify({ action, completed, state }, null, 2));
