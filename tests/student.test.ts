import test from "node:test";
import assert from "node:assert/strict";
import { createStudents, sessionMs } from "../src/rehearsal/students";
import { createOrientation } from "../src/engine/ambulance";
const entry = { id: "synthetic", version: "1.0.0" };
const runtime = createOrientation(undefined, entry);
function finish() {
  let state = runtime.initial();
  for (const action of ["start", "name", "tick", "end"]) {
    state = runtime.transition(state, {
      key: action,
      action,
      seconds: action === "tick" ? 7 : undefined,
    }).state;
  }
  return state;
}
test("Completed practice produces one minimal unscored summary per run", async () => {
  let id = 0;
  const store = createStudents(
    entry,
    () => 0,
    () => String(++id),
  );
  const ticket = store.signIn("Alex");
  const state = finish();
  assert.throws(() => store.complete(ticket, runtime.initial()));
  store.complete(ticket, state);
  store.complete(ticket, state);
  assert.deepEqual(await store.list(ticket), [
    {
      id: "1",
      scenario: "synthetic",
      version: "1.0.0",
      engineVersion: "1.0.0",
      completedAt: "1970-01-01T00:00:00.000Z",
      durationMs: 7000,
      reason: "manual",
    },
  ]);
  store.complete(ticket, finish());
  assert.deepEqual(
    (await store.list(ticket)).map((r) => r.id),
    ["2", "1"],
  );
});
test("Guest, stale session, foreign ID and late responses cannot access summaries", async () => {
  let time = 0;
  const store = createStudents(entry, () => time);
  await assert.rejects(store.list(null));
  const alex = store.signIn("Alex");
  const run = finish();
  store.complete(alex, run);
  const [item] = await store.list(alex);
  assert.throws(() => store.read(null, item.id));
  const late = store.list(alex);
  const sam = store.signIn("Sam");
  await assert.rejects(late);
  assert.throws(() => store.read(sam, item.id));
  assert.throws(() => store.complete(sam, run));
  assert.throws(() => store.complete(alex, finish()));
  assert.deepEqual(await store.list(sam), []);
  store.signOut();
  await assert.rejects(store.list(sam));
  const again = store.signIn("Alex");
  assert.equal(store.read(again, item.id), item);
  assert.throws(() => store.read({ ...again }, item.id));
  time = sessionMs;
  await assert.rejects(store.list(again));
});
