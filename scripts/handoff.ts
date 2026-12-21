import { radioReport } from "./radio-review";
import type { TracePath } from "../src/scenarios/traces";

const baseline = {
  fixture: "signal-ridge",
  caseVersion: "1.0.0",
  engine: "1.0.0",
  model: "1.0.0",
  rubric: "1.0.0",
  traceVersion: "1.0.0",
  traceHash: "c794a734cf7e657967846e8d26ddeb22b655244af6fe675972b20c040d7b12d4",
};

function row(path: TracePath, index: number) {
  const event = path.steps[index];
  if (!event) return "MISSING";
  const refs = Object.entries(path.evidence)
    .filter(([, seq]) => seq === event.seq)
    .map(([key]) => key);
  return JSON.stringify({ ...event, criteria: refs });
}

export function handoff(json: string) {
  let report: ReturnType<typeof radioReport>;
  try {
    report = radioReport(json);
  } catch {
    return { passed: false, text: "FAIL — invalid expectations or replay error. Run review:demo for details." };
  }
  const { results, ...metadata } = report;
  const drift = Object.entries(baseline).filter(
    ([key, value]) => metadata[key as keyof typeof baseline] !== value,
  );
  const passed = !drift.length && results.every((r) => r.passed);
  const lines = [
    (passed ? "PASS" : "FAIL") + " — synthetic replay only. No clinical approval.",
    JSON.stringify(metadata),
    ...drift.map(([key, value]) => "Blocked change in " + key + ", expected " + value),
    "time = elapsed seconds, seconds = command duration, visible = disclosed signal",
  ];
  for (const { name, passed, difference, expected, actual } of results) {
    lines.push("", name + (passed ? " MATCH" : " MISMATCH"));
    if (difference) lines.push("First difference " + JSON.stringify(difference));
    for (let i = 0; i < Math.max(expected.steps.length, actual.steps.length); i++) {
      lines.push("Expected " + row(expected, i), "Actual   " + row(actual, i));
    }
    for (const [label, { terminal, score, evidence }] of [
      ["Expected", expected], ["Actual", actual],
    ] as const) lines.push(label + " end " + JSON.stringify({ terminal, score, evidence }));
  }
  return { passed, text: lines.join("\n") };
}
