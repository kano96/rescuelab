// Build a throwaway copy with synthetic entries. Never modify the normal catalog.
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { rehearsalCatalog } from "../tests/catalogFixture";

mkdirSync(".next", { recursive: true });
const dir = mkdtempSync(".next/catalog-");
for (const path of [
  "src",
  "public",
  "next.config.ts",
  "tsconfig.json",
  "package.json",
])
  cpSync(path, join(dir, path), { recursive: true });
mkdirSync(join(dir, "src/app/api/student"), { recursive: true });
writeFileSync(
  join(dir, "src/app/api/student/route.ts"),
  'export { POST } from "../../../rehearsal/endpoint";',
);
mkdirSync(join(dir, "src/app/student"));
writeFileSync(
  join(dir, "src/app/student/page.tsx"),
  'export {default} from "../../rehearsal/StudentLab";',
);
writeFileSync(
  join(dir, "src/scenarios/catalog.ts"),
  'import type { PracticeEntry } from "./practiceEntry";\nexport const catalog: readonly PracticeEntry[] = ' +
    JSON.stringify(rehearsalCatalog()) +
    ";\n",
);
function run(args: string[], cwd = process.cwd()) {
  const result = spawnSync(process.execPath, args, {
    cwd,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      CATALOG_TEST_DIR: dir,
    },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run(["node_modules/next/dist/bin/next", "build", dir, "--webpack"]);
run(
  [
    resolve("node_modules/tsx/dist/cli.mjs"),
    resolve("scripts/check-review-assets.ts"),
    "--rehearsal",
  ],
  dir,
);
if (process.argv.includes("--preview")) {
  run([
    "node_modules/next/dist/bin/next",
    "start",
    dir,
    "-H",
    "127.0.0.1",
    "-p",
    "3189",
  ]);
} else {
  run([
    "node_modules/@playwright/test/cli.js",
    "test",
    "tests/catalog.spec.ts",
    "tests/student.spec.ts",
  ]);
  if (process.argv.includes("--recovery")) {
    run(["node_modules/tsx/dist/cli.mjs", "scripts/recovery.ts", dir]);
  }
}
