// G4: Vici's guide browser test (scripts/check-guide-render.mjs in the pinned ViciDesign) on the tool, served
// over http, since its modules do not run from a file. Prints Vici's own GUIDE BEHAVIOUR OK when it passes.
import { spawn } from "node:child_process";
import path from "node:path";
import { ROOT, viciDir, fail } from "./lib.mjs";
import { serveStatic } from "../../tests/lib/harness.mjs";

const dir = viciDir();
if (!dir) fail("no ViciDesign checkout in VICI_DIR or next to the repository");
const server = await serveStatic(ROOT, 9590 + Math.floor(Math.random() * 200));
try {
  // Not spawnSync: the server answers from this process, which must stay free while the test runs.
  const child = spawn(process.execPath, [path.join(dir, "scripts", "check-guide-render.mjs"), server.base], { cwd: dir, env: process.env, stdio: "inherit" });
  process.exitCode = await new Promise((resolve) => child.on("close", (code) => resolve(code ?? 1)));
} finally {
  await server.close();
}
