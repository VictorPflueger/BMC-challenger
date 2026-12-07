// Shared by the gate scripts of history/GATES.md: the repository's root, the pin, and where
// ViciDesign is checked out (VICI_DIR, else next to the repository).
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const PIN = "bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235";
export function viciDir() {
  const dir = process.env.VICI_DIR ? path.resolve(process.env.VICI_DIR) : path.resolve(ROOT, "..", "ViciDesign");
  return existsSync(path.join(dir, "package.json")) ? dir : null;
}
export function fail(why) {
  console.log(`FAIL  ${why}`);
  process.exit(1);
}
