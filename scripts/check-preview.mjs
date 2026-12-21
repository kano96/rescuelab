// Inspect only a disposable adapter build, without connecting to AWS.
import { deepStrictEqual, ok } from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const dir = process.argv[2];
if (!dir) throw Error("Pass the disposable preview directory");
const root = resolve(dir, ".amplify");
const read = (name) => readFileSync(join(root, name));
const json = (name) => JSON.parse(read(name).toString());
const manifest = json("deployment-manifest.json");
deepStrictEqual(manifest.compute.default, {
  runtime: "NodeJs-24.x",
  directory: "compute/default",
  entrypoint: "index.js",
});
ok(read("compute/default/index.js").length);
deepStrictEqual(json("static/practice-catalog.json"), []);
for (const page of ["index", "ambulance", "signal-ridge"])
  ok(read("static/" + page + ".html").length);
deepStrictEqual(
  read("static/THIRD-PARTY-NOTICES.txt"),
  readFileSync(join(dir, "public/THIRD-PARTY-NOTICES.txt")),
);
const server = "compute/default/.next/server/";
const paths = Object.keys(json(server + "app-paths-manifest.json"));
deepStrictEqual(
  paths.sort(),
  [
    "/_global-error/page",
    "/_not-found/page",
    "/ambulance/page",
    "/icon.svg/route",
    "/page",
    "/practice-catalog.json/route",
    "/signal-ridge/page",
  ].sort(),
);
const markers = [
  ".local-review/",
  "private-test-only",
  "test-only-reviewer-marker",
  "m3b-synthetic",
  "/api/student",
  "Student sandbox",
];
let files = 0;
for (const entry of readdirSync(root, {
  recursive: true,
  withFileTypes: true,
})) {
  if (!entry.isFile()) continue;
  const name = relative(root, join(entry.parentPath, entry.name));
  if (
    !/\.(html|js|json|body|rsc|txt)$/.test(name) ||
    name.includes("node_modules")
  )
    continue;
  const data = read(name);
  if (markers.some((marker) => data.includes(marker)))
    throw Error("Review marker in " + name);
  if (name.endsWith("practice-catalog.json.body"))
    deepStrictEqual(json(name), []);
  files++;
}
console.log({
  checkedFiles: files,
  routeCount: paths.length,
  runtime: manifest.compute.default.runtime,
});
