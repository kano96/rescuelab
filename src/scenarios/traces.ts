// Offline companion to case schema 1. Times are explicit, whole simulated seconds.
export const pathNames = ["baseline", "adverse", "alternative"] as const;
export type ExpectedStep = {
  seq: number;
  action: string;
  seconds?: number;
  time: number;
  visible: string | number | boolean | null;
  message: string;
};
export type TracePath = {
  steps: ExpectedStep[];
  terminal: string;
  score: number;
  evidence: Record<string, number | null>;
};
export type TraceSet = {
  schema: 1;
  id: string;
  caseVersion: string;
  version: string;
  timeUnit: "seconds";
  paths: Record<(typeof pathNames)[number], TracePath>;
};
type Contract = {
  id: string;
  version: string;
  actions: readonly string[];
  criteria: readonly string[];
};
export function isVersion(v: unknown): v is string {
  return typeof v === "string" && /^\d+\.\d+\.\d+$/.test(v);
}
function exact(
  value: unknown,
  keys: readonly string[],
  where: string,
): asserts value is Record<string, unknown> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).length !== keys.length ||
    keys.some((k) => !Object.hasOwn(value, k))
  )
    throw Error(where + " invalid fields");
}
function validText(value: unknown) {
  return typeof value === "string" && value.trim().length > 0;
}
export function parseTraces(json: string, contract: Contract): TraceSet {
  const raw: unknown = JSON.parse(json);
  exact(
    raw,
    ["schema", "id", "caseVersion", "version", "timeUnit", "paths"],
    "trace",
  );
  if (
    raw.schema !== 1 ||
    raw.id !== contract.id ||
    raw.caseVersion !== contract.version ||
    !isVersion(raw.version) ||
    raw.timeUnit !== "seconds"
  )
    throw Error("Incompatible trace version, case or time unit");
  exact(raw.paths, pathNames, "paths");
  const actions = new Set([
    "start",
    "pause",
    "resume",
    "tick",
    "end",
    "abandon",
    ...contract.actions,
  ]);
  for (const name of pathNames) {
    const path = raw.paths[name];
    exact(path, ["steps", "terminal", "score", "evidence"], name);
    if (
      !validText(path.terminal) ||
      typeof path.score !== "number" ||
      !(path.score >= 0 && path.score <= 100) ||
      !Array.isArray(path.steps) ||
      !path.steps.length ||
      path.steps.length > 500
    )
      throw Error(name + " invalid path");
    let time = 0;
    let phase: "ready" | "running" | "paused" | "ended" = "ready";
    for (const [i, step] of path.steps.entries()) {
      const where = name + " step " + (i + 1);
      const tick = step?.action === "tick";
      exact(
        step,
        [
          "seq",
          "action",
          "time",
          "visible",
          "message",
          ...(tick ? ["seconds"] : []),
        ],
        where,
      );
      const action = step.action;
      if (
        step.seq !== i + 1 ||
        typeof action !== "string" ||
        !actions.has(action) ||
        phase === "ended" ||
        (action === "start") !== (phase === "ready") ||
        (action === "resume" && phase !== "paused") ||
        (phase === "paused" && !["resume", "end", "abandon"].includes(action))
      )
        throw Error(where + " invalid order or action");
      phase =
        action === "pause"
          ? "paused"
          : action === "end" || action === "abandon"
            ? "ended"
            : "running";
      if (tick) {
        if (
          typeof step.seconds !== "number" ||
          !Number.isSafeInteger(step.seconds) ||
          step.seconds <= 0
        )
          throw Error(where + " invalid duration");
        time += step.seconds;
      }
      if (
        step.time !== time ||
        !Number.isSafeInteger(time) ||
        !validText(step.message) ||
        !(
          step.visible === null ||
          validText(step.visible) ||
          typeof step.visible === "boolean" ||
          Number.isFinite(step.visible)
        )
      )
        throw Error(where + " invalid time or disclosure");
    }
    exact(path.evidence, contract.criteria, name + " criteria");
    for (const ref of Object.values(path.evidence)) {
      if (
        ref !== null &&
        (typeof ref !== "number" ||
          !Number.isInteger(ref) ||
          ref < 1 ||
          ref > path.steps.length)
      )
        throw Error(name + " unknown event reference");
    }
  }
  return raw as TraceSet;
}
