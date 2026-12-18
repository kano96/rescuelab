import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  evaluate,
  transition,
  snapshot,
  observed,
  replay,
  visibleEvents,
  type Action,
  type State,
  radio,
} from "../src/engine/radio";
import { checkpoint } from "../src/lib/session";
const storageKey = "rescuelab:ridge";
const { restore, save } = checkpoint(radio, storageKey);
import { ActiveClock } from "../src/lib/clock";
function act(s: State, action: Action, seconds?: number) {
  const r = transition(s, { action, seconds, key: String(s.events.length) });
  assert.ok(r.ok, r.message);
  return r.state;
}
const start = act(initial(), "start");
const scanned = act(start, "scan");
const onBand = act(act(scanned, "channel"), "amber");
const win = act(act(onBand, "tick", 2), "verify");
test("fixed trace yields expected grade and references", () => {
  assert.equal(observed(start), null);
  assert.equal(win.signal, 80);
  assert.equal(win.reason, "verified");
  assert.equal(evaluate(win)?.score, 100);
  assert.deepEqual(
    evaluate(win)?.criteria.map((c) => c.event?.seq),
    [2, 3, 4, 6],
  );
  assert.deepEqual(
    visibleEvents(win).map((e) => e.seq),
    [1, 2, 3, 4, 6],
  );
  const replayed = replay(JSON.parse(JSON.stringify(snapshot(win))));
  assert.deepEqual(replayed, win);
  assert.deepEqual(evaluate(replayed), evaluate(win));
});
test("same-time order, rejected receipts and idempotency", () => {
  for (const cmd of [
    { action: "blue", key: "b" },
    { action: "verify", key: "v" },
    { action: "resume", key: "r" },
    { action: "start", key: "0", seconds: 4 },
  ]) {
    const result = transition(start, cmd);
    assert.equal(result.state, start);
    assert.equal(result.ok, false);
  }
  const original = transition(scanned, { action: "scan", key: "1" });
  assert.ok(original.ok);
  assert.equal(original.message, scanned.events[1].message);
  assert.equal(original.state, scanned);
  assert.equal(transition(scanned, { action: "status", key: "1" }).ok, false);
  assert.equal(transition(scanned, { action: "scan", key: "other" }).ok, false);
  assert.equal(transition(onBand, { action: "amber", key: "new" }).ok, false);
  assert.equal(transition(onBand, { action: "verify", key: "v" }).ok, false);
});
test("split advances agree and bounds hold for all starting time offsets", () => {
  for (let t = 1; t < 180; t++) {
    const a = act(onBand, "tick", t);
    const b = act(act(onBand, "tick", 1), "tick", t);
    assert.equal(b.signal, act(onBand, "tick", t + 1).signal);
    assert.ok(a.signal <= 100);
    assert.ok(act(act(scanned, "blue"), "tick", t).signal >= 10);
  }
});
test("timeout wins over same-second verification and locks the state", () => {
  const end = act(onBand, "tick", 180);
  assert.equal(end.reason, "timeout");
  assert.equal(end.time, 180);
  assert.equal(transition(end, { action: "verify", key: "v" }).state, end);
  assert.equal(evaluate(end)?.score, 75);
});
test("pause, resume, abandon and partial completion have different outcomes", () => {
  const frozen = act(scanned, "pause");
  assert.equal(
    transition(frozen, { action: "tick", seconds: 2, key: "t" }).state,
    frozen,
  );
  assert.equal(act(frozen, "resume").time, 0);
  assert.equal(evaluate(act(frozen, "end"))?.score, 25);
  assert.equal(evaluate(act(frozen, "abandon")), null);
  assert.equal(evaluate(frozen), null);
});
test("scripted answers, alternate path and repeated questions", () => {
  const answered = act(act(scanned, "unknown"), "status");
  assert.equal(answered.signal, scanned.signal);
  const tuned = act(answered, "amber");
  assert.notEqual(
    act(tuned, "status").events.at(-1)?.message,
    answered.events.at(-1)?.message,
  );
  assert.equal(evaluate(act(act(tuned, "tick", 2), "verify"))?.score, 75);
  assert.equal(
    evaluate(act(act(act(start, "channel"), "channel"), "end"))?.score,
    25,
  );
});
test("reject malformed or incompatible replays", () => {
  const saved = snapshot(win);
  for (const seconds of [NaN, Infinity, 0, 1.5, -5, 181])
    assert.equal(
      transition(start, { key: "x", action: "tick", seconds }).ok,
      false,
    );
  for (const value of [
    null,
    [],
    { ...saved, seed: 2 },
    { ...saved, engine: "old" },
    { ...saved, commands: [{}, null] },
    { ...saved, commands: [...saved.commands, saved.commands[0]] },
    { ...saved, commands: Array(501).fill({}) },
  ]) {
    assert.throws(() => replay(value));
  }
  assert.throws(() => restore("invalid"));
  assert.throws(() => restore(" ".repeat(64001)));
  assert.throws(() => restore(JSON.stringify(snapshot(initial()))));
});
test("event cap prevents unbounded logs", () => {
  let s = start;
  while (s.events.length < 500) s = act(s, "unknown");
  assert.equal(s.reason, "limit");
  assert.deepEqual(replay(snapshot(s)), s);
});
test("active clock preserves fractions across pauses", () => {
  const clock = new ActiveClock();
  clock.start(0);
  assert.equal(clock.read(950), 0);
  clock.stop();
  assert.equal(clock.read(5000), 0);
  clock.start(5000);
  assert.equal(clock.read(5050), 1);
  assert.equal(clock.read(5049), 0);
  assert.equal(clock.read(2000000), 180);
});
test("checkpoint integration recomputes results and restores paused", () => {
  const store = new Map<string, string>();
  const storage = {
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  } as unknown as Storage;
  save(storage, onBand);
  const paused = restore(store.get(storageKey)!);
  assert.equal(paused.phase, "paused");
  assert.equal(paused.events.length, 5);
  assert.deepEqual(restore(JSON.stringify(snapshot(paused))), paused);
  save(storage, win);
  assert.deepEqual(restore(store.get(storageKey)!), win);
  save(storage, null);
  assert.equal(store.size, 0);
});
