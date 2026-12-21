import test from "node:test";
import assert from "node:assert/strict";
import { sessionMs } from "../src/rehearsal/students";
import { createService, Refused } from "../src/rehearsal/service";
import { createOrientation } from "../src/engine/ambulance";
const entry = { id: "synthetic", version: "1.0.0" };
const runtime = createOrientation(undefined, entry);
function finish(seconds = 7) {
  let state = runtime.initial();
  for (const action of ["start", "name", "tick", "end"]) {
    state = runtime.transition(state, {
      key: action,
      action,
      seconds: action === "tick" ? seconds : undefined,
    }).state;
  }
  return JSON.parse(JSON.stringify(runtime.snapshot(state)));
}
function fixture() {
  let time = 0;
  const catalog = [entry];
  const service = createService(catalog, () => time);
  const send = service.request;
  const login = (name: string, lab: string | null = null) =>
    send({ op: "login", name, lab }) as { lab: string; token: string };
  const alex = login("Alex");
  function begin(session = alex) {
    return (send({ ...session, op: "begin" }) as { id: string }).id;
  }
  const id = begin();
  const payload = { ...alex, op: "finish", id, snapshot: finish() };
  return {
    alex,
    login,
    send,
    begin,
    id,
    payload,
    catalog,
    advance: () => {
      time += sessionMs;
      service.sweep();
    },
  };
}
const status = (code: number) => (e: unknown) =>
  e instanceof Refused && e.status === code;
test("Replay derives a minimal summary and deduplicates serialized submissions", () => {
  const { send, payload, id, alex, begin } = fixture();
  const expected = {
    id,
    scenario: entry.id,
    version: entry.version,
    engineVersion: "1.0.0",
    completedAt: "1970-01-01T00:00:00.000Z",
    durationMs: 7000,
    reason: "manual",
  };
  assert.deepEqual(send(payload), expected);
  assert.deepEqual(send(JSON.parse(JSON.stringify(payload))), expected);
  assert.throws(() => send({ ...payload, snapshot: finish(8) }), status(409));
  assert.deepEqual(send({ ...alex, op: "list" }), [expected]);
  const next = begin();
  assert.notEqual(next, id);
  assert.deepEqual(send({ ...payload, id: next }), { ...expected, id: next });
});
test("Unknown fields, incompatible versions, incomplete runs and withdrawal fail closed", () => {
  const { send, payload, catalog } = fixture();
  for (const change of [
    { engine: "2.0.0" },
    { version: "0.0.1" },
    { commands: [] },
    { commands: payload.snapshot.commands.slice(0, 2) },
    { commands: Array(501).fill({}) },
    { commands: [{ action: "end", key: "end" }] },
    { score: 100 },
    { owner: "Sam" },
  ])
    assert.throws(
      () => send({ ...payload, snapshot: { ...payload.snapshot, ...change } }),
      Refused,
    );
  assert.throws(() => send({ ...payload, owner: "Alex" }), status(400));
  catalog.pop();
  assert.throws(() => send(payload), status(409));
});
test("Independent clients, foreign IDs and stale completions stay isolated", () => {
  const { send, alex, login, id, payload, begin, advance } = fixture();
  const row = send(payload);
  const other = login("Alex");
  const late = { ...payload, id: begin() };
  assert.throws(() => send({ op: "list" }), status(401));
  for (const op of ["read", "delete"])
    assert.throws(() => send({ ...other, op, id }), status(404));
  const sam = login("Sam", alex.lab);
  assert.throws(() => send(late), status(401));
  assert.throws(() => send({ ...late, ...sam }), status(404));
  assert.deepEqual(send({ ...sam, op: "list" }), []);
  const samRow = send({ ...payload, ...sam, id: begin(sam) });
  send({ ...sam, op: "logout" });
  assert.throws(() => send({ ...sam, op: "list" }), status(401));
  const back = login("Alex", alex.lab);
  assert.deepEqual(send({ ...back, op: "read", id }), row);
  send({ ...back, op: "delete", id });
  assert.throws(() => send({ ...payload, ...back }), status(404));
  assert.deepEqual(send({ ...back, op: "list" }), []);
  const again = login("Sam", alex.lab);
  assert.deepEqual(send({ ...again, op: "list" }), [samRow]);
  const pending = { ...payload, ...again, id: begin(again) };
  advance();
  assert.throws(() => send(pending), status(401));
  assert.throws(() => login("Sam", alex.lab), status(401));
});

test("Workspace capacity releases on clear and expiration", () => {
  const { alex, login, send, advance } = fixture();
  for (let n = 1; n < 100; n++) login("Sam");
  assert.throws(() => login("Sam"), status(429));
  send({ op: "clear", lab: alex.lab });
  login("Sam");
  assert.throws(() => login("Sam"), status(429));
  advance();
  login("Alex");
});
test("Completed and pending attempts share capacity. Discard cannot undo completion", () => {
  const { alex, send, begin, payload, id } = fixture();
  const row = send(payload);
  for (let n = 1; n < 99; n++) begin();
  const pending = begin();
  assert.throws(() => begin(), status(429));
  assert.throws(() => send({ ...alex, op: "discard", id }), status(409));
  for (let i = 0; i < 2; i++) send({ ...alex, op: "discard", id: pending });
  assert.throws(() => send({ ...payload, id: pending }), status(404));
  assert.deepEqual(send({ ...alex, op: "list" }), [row]);
  for (let i = 0; i < 105; i++) {
    const next = begin();
    assert.throws(() => begin(), status(429));
    send({ ...alex, op: "discard", id: next });
  }
  begin();
  send({ ...alex, op: "delete", id });
  begin();
  assert.throws(() => begin(), status(429));
});
