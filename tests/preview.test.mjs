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
import {
  trial,
  estimate,
  containment,
  targets,
} from "../scripts/preview-rehearsal.mjs";

test("sibling environments and access changes stay outside all draft grants", () => {
  for (const phase of Object.keys(drafts)) {
    for (const env of ["staging", "preview-copy", "preview2", "production"]) {
      const sibling = app + "/environment/" + env;
      for (const action of [
        "CreateEnvironment",
        "GetEnvironment",
        "ListDeploymentsForEnvironment",
        "CreateDeployment",
      ])
        ok(!matches(phase, "amplifygen3:" + action, sibling, "us-east-2"));
      ok(
        !matches(
          phase,
          "amplifygen3:GetDeployment",
          sibling + "/deployment/test",
          "us-east-2",
        ),
      );
    }
    for (const action of [
      "EnableAccessControl",
      "DisableAccessControl",
      "GetAccessControl",
      "UpdateEnvironment",
      "DeleteEnvironment",
    ])
      ok(!matches(phase, "amplifygen3:" + action, preview, "us-east-2"));
    for (const rule of drafts[phase].Statement) {
      deepStrictEqual(rule.Condition, {
        StringEquals: { "aws:RequestedRegion": "us-east-2" },
      });
      deepStrictEqual(rule.Resource === "*", phase === "transfer");
      deepStrictEqual(Object.keys(rule).sort(), [
        "Action",
        "Condition",
        "Effect",
        "Resource",
      ]);
    }
  }
});

test("trial counts rebuilds, runtime and logs without filling financial evidence", () => {
  deepStrictEqual(estimate(trial), {
    builds: 2,
    visits: 50,
    requests: 3000,
    transferBytes: 300000000,
    cpuSeconds: 2700,
    memoryGBSeconds: 5100,
    logBytes: 10000000,
    logByteDays: 70000000,
  });
  const stress = estimate({ ...trial, visitsPerHour: 250, retries: 2 });
  deepStrictEqual(
    [stress.cpuSeconds, stress.memoryGBSeconds, stress.logBytes],
    [6600, 10200, 66000000],
  );
  ok(blockers(stress).includes("worstCaseOutOfPocketUSD"));
  for (const invalid of [-1, 0.1, NaN, undefined, Number.MAX_SAFE_INTEGER])
    throws(() => estimate({ ...trial, retries: invalid }));
});

test("first deployment exercise escalates any unconfirmed URL and never permits release", () => {
  const responses = Object.fromEntries(
    targets.map((key) => [key, { status: 403, contentAbsent: true }]),
  );
  const pass = { operatorReady: true, inventoryComplete: true, responses };
  deepStrictEqual(
    containment({
      ...pass,
      responses: {
        ...responses,
        "alias/": { status: 200, contentAbsent: false },
      },
    }).exposedOrUnknown,
    ["alias/"],
  );
  deepStrictEqual(containment(pass), {
    hold: true,
    exposedOrUnknown: [],
    next: "REVIEW_WITH_OWNER",
  });
  for (const key of targets)
    for (const response of [
      undefined,
      { status: 200, contentAbsent: false },
      { status: 302, contentAbsent: true },
      { status: 403, contentAbsent: false },
    ]) {
      deepStrictEqual(
        containment({ ...pass, responses: { ...responses, [key]: response } }),
        { hold: true, exposedOrUnknown: [key], next: "ESCALATE_AND_FREEZE" },
      );
    }
  for (const key of Object.keys(pass))
    deepStrictEqual(
      containment({ ...pass, [key]: undefined }).next,
      "ESCALATE_AND_FREEZE",
    );
});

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
  for (const name of [
    "private.webm",
    "draft.docx",
    "private.json",
    ".env.local",
  ]) {
    const fixture = join(target, name);
    writeFileSync(fixture, "synthetic fixture");
    throws(() => verifyExport(target));
    rmSync(fixture);
  }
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
