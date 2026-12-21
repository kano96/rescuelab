// Offline drafts only. Policy was NOT validated — manual review required before attachment.
import { readFileSync } from "node:fs";
export const app = "arn:aws:amplifygen3:us-east-2:ACCOUNT:app/rescuelab";
export const preview = app + "/environment/preview";

function grant(Resource, ...actions) {
  return {
    Effect: "Allow",
    Action: actions.map((action) => "amplifygen3:" + action),
    Resource,
    Condition: { StringEquals: { "aws:RequestedRegion": "us-east-2" } },
  };
}
const draft = (...Statement) => ({ Version: "2012-10-17", Statement });
export const drafts = {
  inspect: draft(
    grant(app, "GetApp", "ListEnvironments"),
    grant(preview, "GetEnvironment", "ListDeploymentsForEnvironment"),
    grant(preview + "/deployment/*", "GetDeployment"),
  ),
  bootstrap: draft(
    grant(app, "CreateApp"),
    grant(preview, "CreateEnvironment"),
  ),
  transfer: draft(grant("*", "CreateSourceUpload", "GetSourceUpload")),
  deploy: draft(grant(preview, "CreateDeployment")),
};

// Exact matches only for this closed set of templates. No IAM simulation.
export function matches(phase, action, resource, region) {
  if (!Object.hasOwn(drafts, phase)) return false;
  return drafts[phase].Statement.some(
    (rule) =>
      rule.Effect === "Allow" &&
      rule.Action.includes(action) &&
      rule.Condition.StringEquals["aws:RequestedRegion"] === region &&
      (rule.Resource === "*" ||
        (rule.Resource.endsWith("/*")
          ? resource.startsWith(preview + "/deployment/") &&
            /^[a-zA-Z0-9_-]+$/.test(
              resource.slice((preview + "/deployment/").length),
            )
          : resource === rule.Resource)),
  );
}

export const required = {
  accountPlan: "Free",
  amplifyPlan: "Basic",
  overagesDisabled: true,
  accountWindowCoversTrial: true,
  eligibleCreditsChecked: true,
  sharedAllowancesSufficient: true,
  computeCovered: true,
  logsCovered: true,
  automaticResourcesReviewed: true,
  taxExposureCovered: true,
  currentBillDueUSD: 0,
  worstCaseOutOfPocketUSD: 0,
};
export function blockers(evidence = {}, now = Date.now()) {
  const missing = Object.keys(required).filter(
    (key) => evidence[key] !== required[key],
  );
  const age = now - Date.parse(evidence.checkedAt);
  if (
    typeof evidence.checkedAt !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(evidence.checkedAt) ||
    !Number.isFinite(age) ||
    age < 0 ||
    age >= 15 * 60000 ||
    new Date(evidence.checkedAt).toISOString() !== evidence.checkedAt
  )
    missing.push("checkedAt");
  return missing;
}

// Tabletop exercise. A hold stays in force even when checks pass.
export function firstRelease(checks = {}) {
  const failed = [
    "visibilityApproved",
    "guestRetry",
    "emptyCatalog",
    "privateRoutesAbsent",
    "usageCovered",
  ].filter((key) => checks[key] !== true);
  return {
    failed,
    hold: true,
    next: failed.length
      ? "Freeze releases, record serving ID privately and escalate containment to owner"
      : "Request owner review",
  };
}

if (import.meta.main) {
  if (process.argv[2] === "--drafts") {
    console.log(
      JSON.stringify(
        {
          warning:
            "Policy was NOT validated — manual review required before attachment",
          drafts,
        },
        null,
        2,
      ),
    );
  } else {
    const input =
      process.argv[2] === "--stdin" ? JSON.parse(readFileSync(0, "utf8")) : {};
    const missing = blockers(input.financial);
    const exercise = firstRelease(input.checks);
    console.log(JSON.stringify({ missing, exercise }, null, 2));
    if (missing.length || exercise.failed.length) process.exitCode = 1;
  }
}
