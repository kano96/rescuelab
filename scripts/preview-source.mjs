// Offline only. Export committed inputs, never walk the local review folder.
import { execFileSync } from "node:child_process";
import { deepStrictEqual, ok } from "node:assert/strict";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import inventory from "./preview-inventory.json" with { type: "json" };
import { verifyExport } from "./verify-export.mjs";

const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 8 * 1024 * 1024 });
const revision = git("rev-parse", "HEAD").toString().trim();
const controls = [".amplifyignore", "amplify.jsonc"];
for (const name of controls) {
  const committed = git("show", revision + ":" + name);
  ok(
    lstatSync(name).isFile() &&
      readFileSync(name, "utf8").replaceAll("\r\n", "\n") ===
        committed.toString(),
    "Changed preview control " + name,
  );
}
const config = git("show", revision + ":amplify.jsonc").toString();
deepStrictEqual(JSON.parse(config), {
  name: "rescuelab",
  deploy: {
    install: "npm ci --no-audit --no-fund",
    build: "npx --yes @aws-amplifygen3/adapter-nextjs@1.1.0",
    output_directory: ".amplify",
  },
});
const rootFiles = [
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "next.config.ts",
  "LICENSE",
];
const assets = [
  "public/ambulance.png",
  "public/valley.svg",
  "public/THIRD-PARTY-NOTICES.txt",
];
const wanted = [
  ...rootFiles,
  ...assets,
  "src/app/page.tsx",
  "src/app/ambulance/page.tsx",
  "src/app/practice-catalog.json/route.ts",
];
git(
  "diff",
  "--quiet",
  revision,
  "--",
  "src",
  "public",
  ...rootFiles,
  ...controls,
);
git(
  "diff",
  "--cached",
  "--quiet",
  revision,
  "--",
  "src",
  "public",
  ...rootFiles,
  ...controls,
);
const excluded = new Set(
  git("ls-files", "-ci", "--exclude-from=.amplifyignore", "-z")
    .toString()
    .split("\0"),
);
const files = git("ls-tree", "-r", "-z", revision)
  .toString()
  .split("\0")
  .filter(Boolean)
  .map((entry) => entry.split("\t"))
  .filter(([, name]) => name === ".amplifyignore" || !excluded.has(name));
const expected = Object.entries(inventory.inputs).map(([name, id]) => [
  "100644 blob " + id,
  name,
]);
deepStrictEqual(
  files,
  expected,
  "Preview inputs changed since " + inventory.revision,
);
for (const name of wanted)
  ok(
    files.some(([, path]) => path === name),
    "Missing " + name,
  );
const target = mkdtempSync(join(tmpdir(), "rescuelab-preview-"));
for (const [meta, name] of files) {
  if (controls.includes(name)) continue;
  ok(meta.startsWith("100644 blob "), "Unexpected file mode");
  ok(
    rootFiles.includes(name) ||
      assets.includes(name) ||
      (/^src\/(app|components|features|engine|lib|scenarios)\/[a-zA-Z0-9./-]+\.(tsx?|css|svg)$/.test(
        name,
      ) &&
        !/^src\/(app\/(api|student)\/|scenarios\/(review|traces|compare)\.ts)/.test(
          name,
        )),
    "Unexpected input " + name,
  );
  const path = join(target, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, git("cat-file", "blob", meta.split(" ")[2]));
}
writeFileSync(join(target, "amplify.jsonc"), config);
verifyExport(target);
console.log(JSON.stringify({ revision, target, files: files.length - 1 }));
