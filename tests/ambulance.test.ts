import test from "node:test";
import assert from "node:assert/strict";
import { ambulance as a } from "../src/engine/ambulance";
import { radio, evaluate } from "../src/engine/radio";
import { checkpoint } from "../src/lib/session";
import {
  inspectCase,
  eligibleForReviewExport,
  selectPracticeCases,
} from "../src/scenarios/review";

test("M1 schema 1 commands retain score and original event evidence", () => {
  const trace = {
    scenario: "signal-ridge",
    version: "1.0.0",
    engine: "1.0.0",
    rubric: "1.0.0",
    schema: 1,
    seed: 1,
    commands: ["start", "scan", "channel", "amber", "tick", "verify"].map(
      (action, i) => ({
        action,
        key: "event-" + i,
        ...(i === 4 ? { seconds: 2 } : {}),
      }),
    ),
  };
  const s = radio.replay(trace);
  assert.equal(s.signal, 80);
  assert.equal(s.reason, "verified");
  assert.equal(evaluate(s)?.score, 100);
  assert.deepEqual(
    evaluate(s)?.criteria.map((c) => c.event?.seq),
    [2, 3, 4, 6],
  );
  assert.throws(() => a.replay(trace));
});
test("No arbitrary clinical inputs, duplicate observations or premature disclosures", () => {
  let state = a.transition(a.initial(), { action: "start", key: "0" }).state;
  for (const input of [
    { action: "readings" },
    { action: "preference" },
    { action: "scan" },
    { action: "hr", value: "unknown" },
  ])
    assert.equal(a.transition(state, { ...input, key: "1" }).ok, false);
  for (const action of ["name", "explain", "preference", "hr", "readings"]) {
    const result = a.transition(state, {
      action,
      key: String(state.events.length),
    });
    assert.ok(result.ok);
    state = result.state;
    assert.equal(a.transition(state, { action, key: "duplicate" }).ok, false);
  }
  assert.equal(state.events[4].message, "Heart rate • Not measured");
  assert.deepEqual(a.replay(a.snapshot(state)), state);
  assert.equal(a.snapshot(state).rubric, null);
  assert.equal(
    checkpoint(a, "test").restore(JSON.stringify(a.snapshot(state))).phase,
    "paused",
  );
  assert.equal(
    a.transition(state, { action: "tick", seconds: 300, key: "last" }).state
      .reason,
    "timeout",
  );
});
const sample = {
  schema: 1,
  id: "fixture",
  version: "1.0.0",
  sources: [{ id: "s", edition: "fixture", section: "A" }],
  actions: [{ id: "a", source: "s", label: "toggle" }],
  observations: [{ id: "o", initial: "off", unit: "flag", source: "s" }],
  disclosures: [
    { id: "d", action: "a", observation: "o", rule: "show", source: "s" },
  ],
  transitions: [
    {
      id: "t",
      action: "a",
      observation: "o",
      timing: "on toggle",
      change: "on",
      source: "s",
    },
  ],
  criteria: [{ id: "c", action: "a", source: "s", evidence: "toggle event" }],
  traces: ["baseline", "adverse", "alternative"].map((id) => ({
    id,
    source: "s",
    transition: "t",
    criterion: "c",
    expected: "on",
    terminal: "end",
  })),
};
test("Only a matching private approval passes the offline structural gate", () => {
  const json = JSON.stringify(sample);
  const record = {
    ...inspectCase(json),
    status: "approved",
    reviewRef: "test-only",
  };
  assert.ok(eligibleForReviewExport(json, record));
  for (const change of [
    { status: "draft" },
    { status: "withdrawn" },
    { scope: "partial" },
    { version: "2.0.0" },
    { reviewRef: "" },
  ])
    assert.ok(!eligibleForReviewExport(json, { ...record, ...change }));
  assert.ok(!eligibleForReviewExport(json.replace("toggle", "switch"), record));
  assert.ok(!eligibleForReviewExport(json, null));
  for (const change of [
    { schema: 2 },
    { traces: sample.traces.slice(1) },
    { actions: [{ ...sample.actions[0], source: "missing" }] },
    { transitions: [{ ...sample.transitions[0], observation: "missing" }] },
  ])
    assert.throws(() => inspectCase(JSON.stringify({ ...sample, ...change })));
});

test("Offline selection returns only exact current cases and no private metadata", () => {
  const make = (id: string) => JSON.stringify({ ...sample, id });
  const decisions = new Map<string, unknown>();
  const candidates = [
    "bad JSON",
    make("missing"),
    make("fixture"),
    make("fixture"),
  ];
  for (const id of [
    "fixture",
    "draft",
    "withdrawn",
    "stale",
    "altered",
    "wrong-scope",
  ]) {
    const json = make(id);
    const decision = {
      ...inspectCase(json),
      status: "approved",
      reviewRef: "private-test-only",
    };
    decisions.set(id, decision);
    if (id === "draft" || id === "withdrawn") decision.status = id;
    if (id === "wrong-scope") decision.scope = "partial";
    if (id === "stale") candidates.push(json.replace("1.0.0", "1.0.1"));
    else if (id === "altered")
      candidates.push(json.replace("toggle", "changed"));
    else candidates.push(json);
  }
  assert.deepEqual(selectPracticeCases(candidates, decisions), [
    make("fixture"),
  ]);
  decisions.set("fixture", {
    ...inspectCase(make("fixture")),
    reviewRef: "private-test-only",
    status: "withdrawn",
  });
  assert.deepEqual(selectPracticeCases(candidates, decisions), []);
  assert.deepEqual(selectPracticeCases(candidates, new Map()), []);
});
