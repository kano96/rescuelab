import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { handoff } from "./handoff";

const root = "playwright-report/m5b";
mkdirSync(root, { recursive: true });
const dir = mkdtempSync(root + "/run-");
console.log("Local synthetic evidence", dir);
const lock = readFileSync("package-lock.json");
const packages: Record<string, {
  version: string; dev?: boolean; optional?: boolean; integrity?: string;
}> = JSON.parse(lock.toString()).packages;
const inventory = Object.entries(packages)
  .filter(([path]) => path)
  .map(([path, { version, dev, optional, integrity }]) => ({
    path, version, dev: !!dev, optional: !!optional, integrity,
  }));
if (!inventory.length || inventory.some((item) => !item.version))
  throw new Error("Incomplete lock inventory");
const summary = {
  generated: new Date().toISOString(),
  lockSha256: createHash("sha256").update(lock).digest("hex"),
  entries: inventory.length,
  advisories: "UNVERIFIED",
};
writeFileSync(dir + "/inventory.json", JSON.stringify({ ...summary, inventory }, null, 2));
console.log(summary);
const result = handoff(readFileSync("tests/fixtures/radio-traces.json", "utf8"));
writeFileSync(dir + "/comparison.txt", result.text);
console.log(result.text.split("\n")[0]);
if (!result.passed) process.exitCode = 1;
