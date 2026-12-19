// Run after next build. This checks known offline-only markers, not arbitrary secrets.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const isolated = process.argv.includes("--rehearsal");
const markers = [
  ...(isolated
    ? []
    : [
        "m3b-synthetic",
        "Student sandbox",
        "/api/student",
        "Simulated sign-in",
        "Simulate load error",
      ]),
  "m3b-withdrawn",
  "m3b-stale",
  "m3b-missing",
  "test-only-rejected-marker",
  "private-test-only",
  "reviewRef",
  "bundleHash",
  "reviewManifest",
  "radio-traces.json",
  "radio-report.json",
  ".local-review",
  "test-only-draft-marker",
  "test-only-reviewer-marker",
];
let checked = 0;
let foundFixture = false;
for (const root of ["public", ".next/static", ".next/server/app"]) {
  const files = readdirSync(root, {
    recursive: true,
    withFileTypes: true,
  }).filter(
    (entry) =>
      entry.isFile() &&
      (root !== ".next/server/app" ||
        /\.(html|rsc|txt|body|segment|prefetch)$/.test(entry.name)),
  );
  if (!files.length) throw Error("Missing browser output in " + root);
  for (const file of files) {
    const path = join(file.parentPath, file.name);
    const bytes = readFileSync(path);
    if (bytes.includes("m3b-synthetic")) foundFixture = true;
    if (markers.some((marker) => bytes.includes(marker)))
      throw Error("Offline review marker in " + path);
    checked++;
  }
}
if (isolated && !foundFixture) throw Error("Missing synthetic entry");
console.log(
  "No known review markers in",
  checked,
  "browser assets and prerendered files.",
);
