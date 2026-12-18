import test from "node:test";
import assert from "node:assert/strict";
import { ambulance as a } from "../src/engine/ambulance";
import { stateAt, groupOf } from "../src/features/reviewEvents";

test("Debrief reconstructs same-second event boundaries without leaking later observations", () => {
  let s = a.initial();
  for (const action of [
    "start",
    "name",
    "connect",
    "measure",
    "tick",
    "readings",
    "disconnect",
    "end",
  ]) {
    const result = a.transition(s, {
      action,
      key: "event-" + s.events.length,
      ...(action === "tick" ? { seconds: testSeconds } : {}),
    });
    assert.ok(result.ok, result.message);
    s = result.state;
  }
  const before = a.snapshot(s);
  assert.deepEqual(a.visibleEvents(s).map(groupOf), [
    "Session",
    "Interview",
    "Equipment",
    "Equipment",
    "Equipment",
    "Notes",
    "Equipment",
    "Session",
  ]);
  assert.equal(stateAt(a, s, 2).sensors.hr, "offline");
  assert.equal(stateAt(a, s, 3).sensors.hr, "connected");
  assert.equal(stateAt(a, s, 4).sensors.hr, "testing");
  assert.equal(stateAt(a, s, 5).sensors.hr, "complete");
  assert.equal(stateAt(a, s, 5).seen.includes("readings"), false);
  assert.equal(stateAt(a, s, 6).seen.includes("readings"), true);
  assert.equal(stateAt(a, s, 7).sensors.hr, "offline");
  assert.deepEqual(stateAt(a, s, 8), s);
  for (const seq of [0, 1.5, 9]) assert.throws(() => stateAt(a, s, seq));
  assert.deepEqual(a.snapshot(s), before);
});
import {
  channels,
  testSeconds,
  createOrientation,
  type InterviewDraft,
} from "../src/engine/ambulance";

test("Local topics cannot enter orientation or persist draft text", () => {
  const draft: InterviewDraft = {
    title: "Fixture",
    version: "0.1.0",
    hash: "fixture-a",
    topics: [["Fixture question", "Context", "Follow-up", "Reference"]],
    source: "",
    reference: "",
    reflection: "",
    context: "",
  };
  const local = createOrientation(draft);
  const state = local.transition(local.initial(), {
    action: "start",
    key: "start",
  }).state;
  const asked = local.transition(state, { action: "topic-0", key: "first" });
  assert.equal(asked.ok, true);
  assert.equal(
    local.transition(asked.state, { action: "topic-0", key: "again" }).ok,
    false,
  );
  for (const action of ["topic-1", "preference", "explain"])
    assert.equal(local.transition(state, { action, key: "bad" }).ok, false);
  const snapshot = local.snapshot(asked.state);
  assert.equal(snapshot.rubric, null);
  assert.ok(!JSON.stringify(snapshot).includes("Fixture question"));
  assert.deepEqual(local.replay(snapshot), asked.state);
  assert.throws(() => a.replay(snapshot));
  assert.throws(() =>
    createOrientation({ ...draft, hash: "fixture-b" }).replay(snapshot),
  );
  assert.equal(
    a.transition(
      a.transition(a.initial(), { action: "start", key: "start" }).state,
      { action: "topic-0", key: "first" },
    ).ok,
    false,
  );
});
import { projectDemoChannel } from "../src/features/monitorDisplay";

import { radio, evaluate } from "../src/engine/radio";
import { checkpoint } from "../src/lib/session";
import {
  inspectCase,
  reviewManifest,
  eligibleForReviewExport,
  selectPracticeCases,
} from "../src/scenarios/review";

test("All channels keep equipment and observation availability independent", () => {
  for (const [id] of channels) {
    for (const equipment of [
      "offline",
      "connected",
      "testing",
      "lost",
      "complete",
    ] as const) {
      const input = {
        sensors: { ...a.initial().sensors, [id]: equipment },
        observation: { availability: "available", display: "injected" },
      };
      assert.deepEqual(projectDemoChannel(input, id), {
        equipment,
        observation: {
          availability: "unavailable",
          value: null,
          display: "—",
          label: "Not measured",
        },
      });
    }
  }
});
test("Equipment demo keeps five virtual connections independent and replays tests without readings", () => {
  let s = a.initial();
  function run(action: string, seconds?: number) {
    const result = a.transition(s, {
      action,
      seconds,
      key: "demo-" + s.events.length,
    });
    assert.ok(result.ok, result.message);
    s = result.state;
  }
  function blocked(action: string) {
    assert.equal(a.transition(s, { action, key: "blocked" }).ok, false);
  }
  run("start");
  blocked("measure");
  blocked("lose-signal");
  for (const [id] of channels) {
    run(id);
    run("connect");
    blocked("connect");
    run("measure");
    blocked("measure");
    blocked("temp");
    run("tick", 1);
    run("pause");
    blocked("tick");
    blocked("disconnect");
    run("resume");
    run("lose-signal");
    assert.equal(s.sensors[id], "lost");
    blocked("measure");
    run("connect");
    run("measure");
    run("tick", testSeconds);
    assert.equal(s.sensors[id], "complete");
    assert.equal(s.remaining, 0);
  }
  assert.deepEqual(Object.values(s.sensors), Array(5).fill("complete"));
  run("measure");
  run("disconnect");
  run("tick", testSeconds);
  assert.equal(s.sensors.temp, "offline");
  assert.equal(
    a.visibleEvents(s).filter((e) => e.message.includes("Test complete"))
      .length,
    5,
  );
  assert.equal(
    a.transition(s, { action: "connect", key: "bad", value: 1 }).ok,
    false,
  );
  run("end");
  assert.deepEqual(a.replay(a.snapshot(s)), s);
  assert.equal(a.snapshot(s).rubric, null);
});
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

function pack(id: string) {
  const path = {
    steps: [
      { seq: 1, action: "start", time: 0, visible: null, message: "start" },
      { seq: 2, action: "a", time: 0, visible: "on", message: "switch on" },
      { seq: 3, action: "end", time: 0, visible: "on", message: "end" },
    ],
    terminal: "end",
    score: 100,
    evidence: { c: 2 },
  };
  return {
    content: JSON.stringify({ ...sample, id }),
    traces: JSON.stringify({
      id,
      caseVersion: sample.version,
      version: "1.0.0",
      schema: 1,
      timeUnit: "seconds",
      paths: { baseline: path, adverse: path, alternative: path },
    }),
    engine: "1.0.0",
    model: "1.0.0",
    rubric: "1.0.0",
  };
}
test("Only a matching private approval passes the offline structural gate", () => {
  const bundle = pack("fixture");
  const record = {
    ...reviewManifest(bundle),
    status: "approved",
    reviewRef: "test-only",
  };
  assert.ok(eligibleForReviewExport(bundle, record));
  assert.ok(
    !eligibleForReviewExport(bundle, {
      ...inspectCase(bundle.content),
      status: "approved",
      reviewRef: "legacy",
    }),
  );
  for (const change of [
    { status: "draft" },
    { status: "withdrawn" },
    { scope: "partial" },
    { version: "2.0.0" },
    { reviewRef: "" },
    { bundleHash: "invalid" },
  ])
    assert.ok(!eligibleForReviewExport(bundle, { ...record, ...change }));
  for (const change of [
    { engine: "2.0.0" },
    { model: "2.0.0" },
    { rubric: "2.0.0" },
    { content: bundle.content.replace("toggle", "changed") },
    { traces: bundle.traces.replace("switch on", "changed") },
    { traces: bundle.traces.replace('"version":"1.0.0"', '"version":"1.0.1"') },
  ]) {
    const updated = { ...bundle, ...change };
    assert.notEqual(reviewManifest(updated).bundleHash, record.bundleHash);
    assert.deepEqual(
      selectPracticeCases([updated], new Map([["fixture", record]])),
      [],
    );
  }
  assert.ok(
    !eligibleForReviewExport(
      { ...bundle, traces: pack("other").traces },
      record,
    ),
  );
  assert.ok(!eligibleForReviewExport(bundle, null));
  for (const change of [
    { schema: 2 },
    { traces: sample.traces.slice(1) },
    { actions: [{ ...sample.actions[0], source: "missing" }] },
    { transitions: [{ ...sample.transitions[0], observation: "missing" }] },
  ])
    assert.throws(() => inspectCase(JSON.stringify({ ...sample, ...change })));
});

test("Offline selection returns only exact current cases and no private metadata", () => {
  const make = pack;
  const decisions = new Map<string, unknown>();
  const candidates = [
    { ...pack("broken"), content: "bad JSON" },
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
      ...reviewManifest(json),
      status: "approved",
      reviewRef: "private-test-only",
    };
    decisions.set(id, decision);
    if (id === "draft" || id === "withdrawn") decision.status = id;
    if (id === "wrong-scope") decision.scope = "partial";
    if (id === "stale")
      candidates.push({
        ...json,
        content: json.content.replace("1.0.0", "1.0.1"),
      });
    else if (id === "altered")
      candidates.push({
        ...json,
        content: json.content.replace("toggle", "changed"),
      });
    else candidates.push(json);
  }
  assert.deepEqual(selectPracticeCases(candidates, decisions), [
    make("fixture").content,
  ]);
  decisions.set("fixture", {
    ...reviewManifest(make("fixture")),
    reviewRef: "private-test-only",
    status: "withdrawn",
  });
  assert.deepEqual(selectPracticeCases(candidates, decisions), []);
  assert.deepEqual(selectPracticeCases(candidates, new Map()), []);
});
