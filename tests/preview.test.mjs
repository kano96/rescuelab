import test from "node:test";
import { deepStrictEqual, ok, throws } from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs, { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import {
  app,
  preview,
  drafts,
  matches,
  required,
  blockers,
  firstRelease,
} from "../scripts/preview-controls.mjs";
import { verifyExport } from "../scripts/verify-export.mjs";

test("only intended phase, action and scope match draft grants", () => {
  const actions = {
    inspect: {
      GetApp: app,
      ListEnvironments: app,
      GetEnvironment: preview,
      ListDeploymentsForEnvironment: preview,
      GetDeployment: preview + "/deployment/example",
    },
    bootstrap: { CreateApp: app, CreateEnvironment: preview },
    transfer: { CreateSourceUpload: "*", GetSourceUpload: "*" },
    deploy: { CreateDeployment: preview },
  };
  deepStrictEqual(Object.keys(drafts), Object.keys(actions));
  for (const [phase, entries] of Object.entries(actions)) {
    const allowed = (action, scope, region = "us-east-2") =>
      matches(phase, action, scope, region);
    deepStrictEqual(
      drafts[phase].Statement.flatMap((s) => s.Action),
      Object.keys(entries).map((a) => "amplifygen3:" + a),
    );
    for (const [name, scope] of Object.entries(entries)) {
      const action = "amplifygen3:" + name;
      ok(allowed(action, scope));
      ok(!allowed(action, scope, "us-west-2"));
      for (const other of Object.keys(actions))
        if (other !== phase) ok(!matches(other, action, scope, "us-east-2"));
      for (const wrong of [
        preview.replace("preview", "production"),
        scope.replace("rescuelab", "elsewhere"),
        scope.replace("ACCOUNT", "OTHER"),
        preview + "/deployment/id/more",
      ]) {
        // Transfer grants intentionally cannot discriminate by app.
        if (wrong !== scope)
          deepStrictEqual(allowed(action, wrong), phase === "transfer");
      }
    }
    ok(!allowed("iam:PassRole", "arn:aws:iam::OTHER:role/example"));
    ok(!allowed("billing:UpdateBillingPreferences", "*"));
    ok(!allowed("amplifygen3:UpdateEnvironment", preview));
  }
});

test("financial evidence fails closed on missing, adverse or expired checks", () => {
  const now = Date.UTC(2026, 11, 21);
  const good = { ...required, checkedAt: new Date(now).toISOString() };
  deepStrictEqual(blockers(good, now), []);
  for (const key of Object.keys(good)) {
    ok(blockers({ ...good, [key]: undefined }, now).includes(key));
    ok(
      blockers(
        { ...good, [key]: typeof good[key] === "number" ? 1 : false },
        now,
      ).includes(key),
    );
  }
  for (const offset of [-1, 900000])
    ok(blockers(good, now + offset).includes("checkedAt"));
  ok(blockers().length > 0);
});

test("first release stays on hold without a rollback target", () => {
  const pass = {
    visibilityApproved: true,
    guestRetry: true,
    emptyCatalog: true,
    privateRoutesAbsent: true,
    usageCovered: true,
  };
  ok(firstRelease(pass).hold);
  for (const key of Object.keys(pass)) {
    const result = firstRelease({ ...pass, [key]: false });
    deepStrictEqual(result.failed, [key]);
    ok(result.hold && result.next.startsWith("Freeze"));
  }
  ok(firstRelease().failed.length === 5);
});

test("clean Git export rejects extra, linked, changed and missing inputs", (t) => {
  const { target } = JSON.parse(
    execFileSync(process.execPath, ["scripts/preview-source.mjs"], {
      encoding: "utf8",
    }),
  );
  verifyExport(target);
  const extra = join(target, "RescueLab.html");
  writeFileSync(extra, "fixture");
  throws(() => verifyExport(target));
  rmSync(extra);
  const api = join(target, "src/app/api");
  mkdirSync(api);
  throws(() => verifyExport(target));
  rmSync(api, { recursive: true });
  const real = fs.lstatSync;
  const mock = t.mock.method(fs, "lstatSync", (path) =>
    path === join(target, "public")
      ? {
          isDirectory: () => false,
          isFile: () => false,
          isSymbolicLink: () => true,
        }
      : real(path),
  );
  throws(() => verifyExport(target), /Unexpected file or link/);
  mock.mock.restore();
  verifyExport(target);
  const config = join(target, "amplify.jsonc");
  writeFileSync(config, "{}");
  throws(() => verifyExport(target));
  rmSync(config);
  throws(() => verifyExport(target));
});
