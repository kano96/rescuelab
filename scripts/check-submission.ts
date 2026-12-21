import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { checkSubmission } from "./submission";

const result = checkSubmission(name => {
  const path = resolve(name);
  if (!path.startsWith(process.cwd() + sep) || !existsSync(path)) return;
  if (!path.endsWith(".md") && !path.endsWith(".vtt")) return "present";
  if (statSync(path).isFile()) return readFileSync(path, "utf8");
});
console.log(result);
console.log("External access, evidence validity and publication approval UNVERIFIED");
if (result.errors.length || (process.argv.includes("--strict") && result.pending.length))
  process.exitCode = 1;
