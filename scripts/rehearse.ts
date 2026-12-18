import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { radioReport } from "./radio-review";

const input = readFileSync("tests/fixtures/radio-traces.json", "utf8");
const report = radioReport(input);
mkdirSync(".local-review", { recursive: true });
// Synthetic sentinels for the post-build browser asset check. Never use real identities here.
writeFileSync(
  ".local-review/synthetic-sentinels.json",
  JSON.stringify({
    draft: "test-only-draft-marker",
    reviewer: "test-only-reviewer-marker",
    reviewRef: "private-test-only",
  }),
);
const file = ".local-review/radio-report.json";
writeFileSync(file, JSON.stringify(report, null, 2) + "\n");
for (const path of report.results) {
  console.log(
    path.name,
    path.passed ? "PASS" : JSON.stringify(path.difference),
  );
  if (!path.passed) process.exitCode = 1;
}
console.log("Abstract rehearsal only. Report saved to", file);
