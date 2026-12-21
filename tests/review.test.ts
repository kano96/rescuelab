import test from "node:test";
import assert from "node:assert/strict";
import fixture from "./fixtures/radio-traces.json";
import { radioReport } from "../scripts/radio-review";
import { comparePath } from "../src/scenarios/compare";
test("A later rejected action cannot mask an earlier disclosure difference", () => {
  const copy = structuredClone(fixture);
  copy.paths.baseline.steps[3].action = "blue";
  const run = () => radioReport(JSON.stringify(copy)).results[0].difference;
  assert.equal(run()?.step, 4);
  copy.paths.baseline.steps[3].message = "Blue selected. Signal falling.";
  copy.paths.baseline.steps[4].visible = 52;
  assert.equal(run()?.field, "command");
  assert.equal(run()?.step, 6);
});
import { pathNames, type TracePath } from "../src/scenarios/traces";

for (const name of pathNames)
  test("Worksheet replay: " + name, () => {
    const path = radioReport(JSON.stringify(fixture)).results.find(
      (p) => p.name === name,
    )!;
    assert.equal(path.passed, true, JSON.stringify(path.difference));
  });
test("Only ordered, referenced commands with explicit seconds are accepted", () => {
  for (const change of [
    { schema: 2 },
    { timeUnit: "ms" },
    { caseVersion: "2.0.0" },
    { paths: {} },
  ])
    assert.throws(() => radioReport(JSON.stringify({ ...fixture, ...change })));
  for (const change of [
    { seq: 1 },
    { time: 1 },
    { action: "bogus" },
    { action: "resume" },
    { action: "start" },
    { visible: {} },
    { message: "" },
    { seconds: 1 },
  ]) {
    const copy = structuredClone(fixture);
    Object.assign(copy.paths.baseline.steps[1], change);
    assert.throws(() => radioReport(JSON.stringify(copy)), /baseline step 2/);
  }
  for (const evidence of [
    { ...fixture.paths.baseline.evidence, scan: 0 },
    { ...fixture.paths.baseline.evidence, scan: 12 },
    { unknown: 1 },
  ]) {
    const copy = structuredClone(fixture);
    Object.assign(copy.paths.baseline, { evidence });
    assert.throws(() => radioReport(JSON.stringify(copy)));
  }
});
test("First difference identifies missing disclosures, missing events and rubric errors", () => {
  const expected: TracePath = fixture.paths.baseline;
  const actual = structuredClone(expected);
  actual.steps[1].visible = null;
  actual.steps[2].message = "hidden";
  assert.deepEqual(comparePath(expected, actual), {
    step: 2,
    field: "visible",
    expected: 56,
    actual: null,
  });
  assert.equal(
    comparePath(expected, { ...expected, steps: expected.steps.slice(0, 3) })
      ?.step,
    4,
  );
  for (const [field, value] of [
    ["score", 0],
    ["terminal", "timeout"],
    ["evidence", { ...expected.evidence, scan: 1 }],
  ] as const) {
    const copy = structuredClone(fixture);
    Object.assign(copy.paths.baseline, { [field]: value });
    const path = radioReport(JSON.stringify(copy)).results[0];
    assert.equal(path.passed, false);
    assert.equal(path.difference?.field, field);
  }
});

import { readFileSync } from "node:fs";
import { handoff } from "../scripts/handoff";

test("Handoff pairs each event and terminal with its evidence", () => {
  const result = handoff(readFileSync("tests/fixtures/radio-traces.json", "utf8"));
  assert.equal(result.passed, true, result.text);
  const count = Object.values(fixture.paths).reduce((n, p) => n + p.steps.length, 0);
  assert.equal(result.text.match(/criteria"/g)?.length, count * 2);
  assert.equal(result.text.match(/end \{"terminal"/g)?.length, 6);
});

test("Missing expectations, version drift and edited bytes block acceptance", () => {
  for (const input of [null, { ...fixture, paths: {} }, { ...fixture, version: "2.0.0" }, fixture])
    assert.equal(handoff(JSON.stringify(input)).passed, false);
});

test("Handoff highlights the first changed message even on hash drift", () => {
  const copy = structuredClone(fixture);
  copy.paths.baseline.steps[1].message = "Different";
  const result = handoff(JSON.stringify(copy));
  assert.equal(result.passed, false);
  assert.match(result.text, /First difference .*"step":2,"field":"message"/);
  assert.match(result.text, /Blocked change in traceHash/);
});

test("Trace version changes are identified even when paths match", () => {
  const result = handoff(JSON.stringify({ ...fixture, version: "1.0.1" }));
  assert.equal(result.passed, false);
  assert.match(result.text, /Blocked change in traceVersion/);
});

import { radio, version } from "../src/engine/radio";
import { ridge } from "../src/scenarios/ridge";
import { guestCatalog, reviewManifest } from "../src/scenarios/review";

test("Signal Ridge correction isolates the affected criterion and withdraws the old decision", () => {
  const source = "rules";
  const original = {
    engine: version, model: ridge.version, rubric: ridge.rubric,
    traces: readFileSync("tests/fixtures/radio-traces.json", "utf8"),
    content: JSON.stringify({
      schema: 1, id: ridge.id, version: ridge.version,
      sources: [{ id: source, edition: ridge.version, section: "Signal Ridge" }],
      actions: radio.actions.map(id => ({ id, label: id, source })),
      observations: [{ id: "signal", unit: "points", initial: String(ridge.initial), source }],
      disclosures: [{ id: "read", rule: "Reveal signal", action: "scan", observation: "signal", source }],
      transitions: [{ id: "tune", timing: "on tick", change: "gain", action: "amber", observation: "signal", source }],
      criteria: ridge.criteria.map(({ action, title }) => ({ id: action, action, evidence: title, source })),
      traces: pathNames.map(id => ({
        id, expected: id, terminal: fixture.paths[id].terminal,
        transition: "tune", criterion: "amber", source,
      })),
    }),
  };
  const manifest = reviewManifest(original);
  const register = new Map([[ridge.id, { ...manifest, status: "approved", reviewRef: "synthetic-test-only" }]]);
  assert.deepEqual(guestCatalog([original], register), [{ id: ridge.id, version: ridge.version }]);

  const edited = structuredClone(fixture);
  edited.paths.baseline.steps[3].message = "Synthetic correction";
  const updated = { ...original, traces: JSON.stringify(edited) };
  const results = radioReport(updated.traces).results;
  const baseline = results.find(r => r.name === "baseline")!;
  assert.deepEqual(results.filter(r => !r.passed).map(r => r.name), ["baseline"]);
  assert.equal(baseline.difference?.step, 4);
  assert.equal(baseline.difference?.field, "message");
  assert.equal(baseline.expected.evidence.amber, baseline.difference?.step);
  assert.equal(baseline.actual.score, baseline.expected.score);
  assert.notEqual(reviewManifest(updated).traceHash, manifest.traceHash);
  assert.deepEqual(guestCatalog([updated], register), []);
  const revision = { ...updated, traces: JSON.stringify({ ...edited, version: "1.0.1" }) };
  assert.notEqual(reviewManifest(revision).bundleHash, manifest.bundleHash);
  assert.deepEqual(guestCatalog([revision], register), []);
  assert.ok(handoff(original.traces).passed);
});
