import { createHash, randomUUID } from "node:crypto";
import { createOrientation } from "../engine/ambulance";
import { version as engineVersion } from "../engine/engine";
import type { PracticeEntry } from "../scenarios/practiceEntry";
import { sessionMs, type Student, type Summary } from "./students";

type RecordRow = { summary: Summary; digest: string };
type Lab = {
  deadline: number;
  rows: Map<Student, Map<string, RecordRow>>;
  session?: { name: Student; token: string; pending: Set<string> };
};
export class Refused extends Error {
  constructor(readonly status: number) {
    super("Request refused");
  }
}
function check(ok: unknown, status = 400): asserts ok {
  if (!ok) throw new Refused(status);
}
function fields(
  value: unknown,
  names: string,
): asserts value is Record<string, unknown> {
  check(value && typeof value === "object" && !Array.isArray(value));
  const expected = names.split(" ");
  check(
    Object.keys(value).length === expected.length &&
      expected.every((k) => Object.hasOwn(value, k)),
  );
}

// One sandbox per open rehearsal page. Only login chooses a fictional profile.
export function createService(
  catalog: readonly PracticeEntry[],
  now = Date.now,
) {
  const labs = new Map<string, Lab>();
  function sweep() {
    for (const [key, lab] of labs) if (lab.deadline <= now()) labs.delete(key);
  }
  function request(body: unknown) {
    sweep();
    check(body && typeof body === "object");
    const input = body as Record<string, unknown>;
    const op = input.op;
    if (op === "login") {
      fields(input, "op lab name");
      const { name } = input;
      check(name === "Alex" || name === "Sam");
      check(input.lab === null || typeof input.lab === "string");
      const key = input.lab ?? randomUUID();
      if (input.lab === null) {
        check(labs.size < 100, 429);
        labs.set(key, { deadline: 0, rows: new Map() });
      }
      const lab = labs.get(key);
      check(lab, 401);
      lab.deadline = now() + sessionMs;
      lab.session = { name, token: randomUUID(), pending: new Set() };
      if (!lab.rows.has(name)) lab.rows.set(name, new Map());
      return { lab: key, token: lab.session.token };
    }
    if (op === "clear") {
      fields(input, "op lab");
      check(typeof input.lab === "string");
      labs.delete(input.lab);
      return null;
    }
    check(
      "lab" in input && typeof input.lab === "string" && "token" in input,
      401,
    );
    const lab = labs.get(input.lab);
    const session = lab?.session;
    check(lab && session && session.token === input.token, 401);
    const rows = lab.rows.get(session.name)!;
    if (op === "logout" || op === "list" || op === "begin") {
      fields(input, "op lab token");
      if (op === "logout") {
        delete lab.session;
        return null;
      }
      if (op === "list")
        return [...rows.values()].reverse().map((row) => row.summary);
      check(catalog.length === 1, 409);
      check(session.pending.size + rows.size < 100, 429);
      const id = randomUUID();
      session.pending.add(id);
      return { id };
    }
    check(
      op === "read" || op === "delete" || op === "finish" || op === "discard",
    );
    fields(
      input,
      op === "finish" ? "op lab token id snapshot" : "op lab token id",
    );
    const { id } = input;
    check(typeof id === "string" && id.length <= 64);
    const existing = rows.get(id);
    if (op === "discard") {
      // Safe to repeat after a lost response. Completed rows require explicit deletion.
      check(!existing, 409);
      session.pending.delete(id);
      return null;
    }
    if (op !== "finish") {
      check(existing, 404);
      if (op === "read") return existing.summary;
      rows.delete(id);
      return null;
    }
    check(existing || session.pending.has(id), 404);
    const { snapshot } = input;
    fields(snapshot, "schema scenario version engine rubric seed commands");
    const entry = catalog.find(
      (e) => e.id === snapshot.scenario && e.version === snapshot.version,
    );
    check(entry, 409);
    const runtime = createOrientation(undefined, entry);
    let replay;
    try {
      replay = runtime.replay(snapshot);
    } catch {
      throw new Refused(400);
    }
    const { phase, reason, time } = replay;
    check(
      phase === "complete" &&
        (reason === "manual" || reason === "timeout" || reason === "limit"),
    );
    const digest = createHash("sha256")
      .update(JSON.stringify(runtime.snapshot(replay)))
      .digest("hex");
    if (existing) {
      check(existing.digest === digest, 409);
      return existing.summary;
    }
    const summary: Summary = Object.freeze({
      id,
      scenario: entry.id,
      version: entry.version,
      engineVersion,
      completedAt: new Date(now()).toISOString(),
      durationMs: time * 1000,
      reason,
    });
    session.pending.delete(id);
    rows.set(id, { summary, digest });
    return summary;
  }
  return { request, sweep };
}
