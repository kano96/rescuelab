// Synthetic planning arithmetic only. No AWS calls, pricing or authorization.
import { ok } from "node:assert/strict";
import { blockers } from "./preview-controls.mjs";

export const trial = {
  hours: 2,
  retries: 1,
  buildSeconds: 600,
  buildCpu: 2,
  buildGB: 4,
  visitsPerHour: 25,
  requestsPerVisit: 60,
  bytesPerVisit: 6000000,
  computeMsPerRequest: 100,
  requestCpu: 1,
  requestGB: 1,
  logBytesPerBuild: 2000000,
  logBytesPerRequest: 2000,
  retentionDays: 7,
};

export function estimate(input) {
  for (const key of Object.keys(trial)) {
    ok(
      Number.isSafeInteger(input[key]) &&
        input[key] >= (key === "retries" ? 0 : 1),
      "Invalid " + key,
    );
  }
  const builds = input.retries + 1;
  const visits = input.hours * input.visitsPerHour;
  const requests = visits * input.requestsPerVisit;
  const runtimeSeconds = (requests * input.computeMsPerRequest) / 1000;
  const buildSeconds = builds * input.buildSeconds;
  const logBytes =
    builds * input.logBytesPerBuild + requests * input.logBytesPerRequest;
  const result = {
    builds,
    visits,
    requests,
    transferBytes: visits * input.bytesPerVisit,
    cpuSeconds:
      buildSeconds * input.buildCpu + runtimeSeconds * input.requestCpu,
    memoryGBSeconds:
      buildSeconds * input.buildGB + runtimeSeconds * input.requestGB,
    logBytes,
    logByteDays: logBytes * input.retentionDays,
  };
  for (const value of Object.values(result))
    ok(Number.isSafeInteger(Math.ceil(value)), "Scenario too large");
  return result;
}

// Simulate anonymous checks for both URL types. No actual requests.
export const surfaces = ["environment", "deployment"];
export const paths = [
  "/",
  "/ambulance",
  "/ambulance?draft=2",
  "/signal-ridge",
  "/practice-catalog.json",
  "/ambulance.png",
  "/valley.svg",
  "/icon.svg",
  "/THIRD-PARTY-NOTICES.txt",
  "/_next/static/example.js",
];
export const targets = surfaces.flatMap((surface) =>
  paths.map((path) => surface + path),
);
export function containment({
  operatorReady,
  inventoryComplete,
  responses = {},
} = {}) {
  const exposedOrUnknown = [
    ...new Set([...targets, ...Object.keys(responses)]),
  ].filter((key) => {
    const response = responses[key];
    return (
      !response ||
      ![401, 403].includes(response.status) ||
      response.contentAbsent !== true
    );
  });
  const verified =
    operatorReady === true &&
    inventoryComplete === true &&
    !exposedOrUnknown.length;
  return {
    hold: true,
    exposedOrUnknown,
    next: verified ? "REVIEW_WITH_OWNER" : "ESCALATE_AND_FREEZE",
  };
}

if (import.meta.main) {
  const failure = Object.fromEntries(
    targets.map((key) => [key, { status: 403, contentAbsent: true }]),
  );
  failure["deployment/ambulance"] = { status: 200, contentAbsent: false };
  console.log(
    JSON.stringify(
      {
        scope: "Offline exercise only",
        assumptions: trial,
        baseline: estimate(trial),
        stress: estimate({
          ...trial,
          visitsPerHour: trial.visitsPerHour * 10,
          retries: 2,
        }),
        financialEvidenceMissing: blockers(),
        directUrlExposure: containment({
          operatorReady: true,
          inventoryComplete: true,
          responses: failure,
        }),
      },
      null,
      2,
    ),
  );
}
