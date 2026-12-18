import test from "node:test";
import assert from "node:assert/strict";
import { radio, evaluate, type Action } from "../src/engine/radio";

// Independent worksheet expectations for Signal Ridge 1.0.0 only.
type Step = {
  action: Action;
  time: number;
  signal: number | null;
  message: string;
};
type Path = {
  commands: readonly { action: Action; seconds?: number }[];
  expected: readonly Step[];
  terminal: string;
  score: number;
  evidence: readonly (number | null)[];
};
const start: Step = {
  action: "start",
  time: 0,
  signal: null,
  message: "Session started.",
};
const scan: Step = {
  action: "scan",
  time: 0,
  signal: 56,
  message: "Relay scanned. Receiver is offline.",
};
const channel: Step = {
  action: "channel",
  time: 0,
  signal: 56,
  message:
    "Base is transmitting on Amber. Can you match the relay to that channel?",
};
const amber: Step = {
  action: "amber",
  time: 0,
  signal: 56,
  message: "Amber selected. Signal rising.",
};
const tick: Step = {
  action: "tick",
  time: 2,
  signal: 80,
  message: "Clock advanced.",
};
const verify: Step = {
  action: "verify",
  time: 2,
  signal: 80,
  message: "Test ping received. Link verified.",
};
const paths: Record<"baseline" | "adverse" | "alternative", Path> = {
  baseline: {
    commands: [
      { action: "start" },
      { action: "scan" },
      { action: "channel" },
      { action: "amber" },
      { action: "tick", seconds: 2 },
      { action: "verify" },
    ],
    expected: [start, scan, channel, amber, tick, verify],
    terminal: "verified",
    score: 100,
    evidence: [2, 3, 4, 6],
  },
  adverse: {
    commands: [
      { action: "start" },
      { action: "scan" },
      { action: "blue" },
      { action: "tick", seconds: 180 },
    ],
    expected: [
      start,
      scan,
      {
        action: "blue",
        time: 0,
        signal: 56,
        message: "Blue selected. Signal falling.",
      },
      { action: "tick", time: 180, signal: 10, message: "Time expired." },
    ],
    terminal: "timeout",
    score: 25,
    evidence: [2, null, null, null],
  },
  alternative: {
    commands: [
      { action: "start" },
      { action: "channel" },
      { action: "scan" },
      { action: "amber" },
      { action: "tick", seconds: 1 },
      { action: "tick", seconds: 1 },
      { action: "verify" },
    ],
    expected: [
      start,
      { ...channel, signal: null },
      scan,
      amber,
      { ...tick, time: 1, signal: 68 },
      tick,
      verify,
    ],
    terminal: "verified",
    score: 100,
    evidence: [3, 2, 4, 7],
  },
};
function checkPath(path: Path) {
  let state = radio.initial();
  for (
    let i = 0;
    i < Math.max(path.commands.length, path.expected.length);
    i++
  ) {
    const label = "step " + (i + 1);
    const command = path.commands[i];
    assert.ok(
      command && path.expected[i],
      label + " missing command or expectation",
    );
    const result = radio.transition(state, { ...command, key: "review-" + i });
    assert.ok(result.ok, label + " rejected");
    state = result.state;
    const { action, time, signal, message } = state.events[i];
    assert.deepEqual(
      { action, time, signal, message },
      path.expected[i],
      label + " differs",
    );
  }
  assert.equal(state.reason, path.terminal, "terminal reason");
  const evaluation = evaluate(state);
  assert.equal(evaluation?.score, path.score, "score");
  assert.deepEqual(
    evaluation?.criteria.map((c) => c.event?.seq ?? null),
    path.evidence,
    "criterion event references",
  );
  assert.deepEqual(radio.replay(radio.snapshot(state)), state);
}
for (const [name, path] of Object.entries(paths))
  test("Worksheet replay: " + name, () => checkPath(path));
test("Worksheet stops at first discrepancy and checks final evidence", () => {
  const path = paths.baseline;
  assert.throws(
    () =>
      checkPath({
        ...path,
        expected: [start, { ...scan, signal: null }, amber],
      }),
    /step 2 differs/,
  );
  assert.throws(
    () => checkPath({ ...path, terminal: "timeout" }),
    /terminal reason/,
  );
  assert.throws(
    () => checkPath({ ...path, evidence: [] }),
    /criterion event references/,
  );
});
