import { createOrientation, type Orientation } from "../engine/ambulance";
import { version as engineVersion } from "../engine/engine";
import type { PracticeEntry } from "../scenarios/practiceEntry";

export type Student = "Alex" | "Sam";
export type Ticket = Readonly<{ name: Student }>;
export type Summary = Readonly<{
  id: string;
  scenario: string;
  version: string;
  engineVersion: string;
  completedAt: string;
  durationMs: number;
  reason: "manual" | "timeout" | "limit";
}>;

// One instance per rehearsal page. A ticket is valid by identity, never by name.
export function createStudents(
  entry: PracticeEntry,
  now = Date.now,
  newId = () => crypto.randomUUID() as string,
) {
  const runtime = createOrientation(undefined, entry);
  let active: Ticket | null = null;
  let expires = 0;
  const rows = new Map<Student, Map<string, Summary>>();
  const saved = new WeakMap<Orientation, Ticket>();
  function own(ticket: Ticket | null) {
    if (!ticket || ticket !== active || now() >= expires)
      throw Error("Session unavailable");
    return rows.get(ticket.name)!;
  }
  return {
    signIn(name: Student) {
      active = Object.freeze({ name });
      expires = now() + sessionMs;
      if (!rows.has(name)) rows.set(name, new Map());
      return active;
    },
    clear() {
      active = null;
      rows.clear();
    },
    signOut() {
      active = null;
    },
    async list(ticket: Ticket | null, wait: Promise<void> = Promise.resolve()) {
      own(ticket);
      await wait;
      return [...own(ticket).values()].reverse();
    },
    read(ticket: Ticket | null, id: string) {
      const row = own(ticket).get(id);
      if (!row) throw Error("Summary unavailable");
      return row;
    },
    complete(ticket: Ticket, state: Orientation) {
      const records = own(ticket);
      if (saved.has(state)) {
        if (saved.get(state) !== ticket) throw Error("Attempt unavailable");
        return;
      }
      const { phase, time, reason } = runtime.replay(runtime.snapshot(state));
      if (
        phase !== "complete" ||
        !(reason === "timeout" || reason === "manual" || reason === "limit")
      )
        throw Error("Incomplete attempt");
      const id = newId();
      records.set(
        id,
        Object.freeze({
          id,
          scenario: entry.id,
          version: entry.version,
          engineVersion,
          completedAt: new Date(now()).toISOString(),
          durationMs: time * 1000,
          reason,
        }),
      );
      saved.set(state, ticket);
    },
  };
}
export const sessionMs = 15 * 60 * 1000;
