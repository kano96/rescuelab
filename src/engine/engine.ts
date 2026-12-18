export const version = "1.0.0";
export type Lifecycle =
  "start" | "pause" | "resume" | "tick" | "end" | "abandon";
export type Command<A extends string> = Readonly<{
  action: A | Lifecycle;
  key: string;
  seconds?: number;
}>;
export type EventRecord<A extends string, E extends object> = Command<A> &
  Readonly<{ seq: number; time: number; message: string }> &
  Readonly<E>;
export type Session<A extends string, E extends object> = Readonly<{
  phase: "ready" | "running" | "paused" | "complete" | "abandoned";
  time: number;
  reason: string | null;
  events: readonly EventRecord<A, E>[];
}>;
export type Result<S> = { ok: boolean; message: string; state: S };
export interface Runtime<S> {
  duration: number;
  initial: () => S;
  transition: (s: S, input: unknown) => Result<S>;
  replay: (input: unknown) => S;
  snapshot: (s: S) => unknown;
}
type Scenario<A extends string, F extends object, E extends object> = {
  contract: {
    scenario: string;
    version: string;
    rubric: string | null;
    seed: number;
  };
  actions: readonly A[];
  duration: number;
  initial: () => F;
  observation: (model: Readonly<F>) => E;
  apply: (
    model: Readonly<F>,
    action: A | "tick",
    elapsed: number,
  ) => { reject: string } | { fields: F; message: string; finish?: string };
};
const maxEvents = 500;
export const terminal = (s: Pick<Session<never, object>, "phase">) =>
  s.phase === "complete" || s.phase === "abandoned";

// One command log is authoritative. Neither snapshots nor UI can supply derived values.
export function createEngine<
  A extends string,
  F extends object,
  E extends object,
>(rules: Scenario<A, F, E>) {
  type State = Session<A, E> & Readonly<F>;
  const actions: readonly string[] = [
    "start",
    "pause",
    "resume",
    "tick",
    "end",
    "abandon",
    ...rules.actions,
  ];
  const initial = (): State => ({
    ...rules.initial(),
    phase: "ready",
    time: 0,
    reason: null,
    events: [],
  });
  function valid(cmd: unknown): cmd is Command<A> {
    if (!cmd || typeof cmd !== "object" || Array.isArray(cmd)) return false;
    const { key, action, seconds } = cmd as Command<A>;
    return (
      Object.keys(cmd).every((k) => ["action", "key", "seconds"].includes(k)) &&
      typeof key === "string" &&
      /^[a-z0-9-]{1,60}$/.test(key) &&
      actions.includes(action) &&
      (action === "tick"
        ? typeof seconds === "number" &&
          Number.isSafeInteger(seconds) &&
          seconds > 0 &&
          seconds <= rules.duration
        : seconds === undefined)
    );
  }
  function transition(s: State, input: unknown): Result<State> {
    const reject = (message: string) => ({ state: s, ok: false, message });
    if (!valid(input)) return reject("Invalid command.");
    const { action, key, seconds } = input;
    const earlier = s.events.find((e) => e.key === key);
    if (earlier)
      return earlier.action === action && earlier.seconds === seconds
        ? { state: s, ok: true, message: earlier.message }
        : reject("Command ID already used.");
    if (terminal(s)) return reject("This attempt has ended.");
    let next: State = s;
    let message: string;
    if (action === "start" && s.phase === "ready") {
      next = { ...s, phase: "running" };
      message = "Session started.";
    } else if (s.phase === "ready" || action === "start")
      return reject("Invalid start.");
    else if (action === "abandon") {
      next = { ...s, phase: "abandoned", reason: "abandoned" };
      message = "Session abandoned.";
    } else if (action === "end") {
      next = { ...s, phase: "complete", reason: "manual" };
      message = "Session ended early.";
    } else if (action === "pause" && s.phase === "running") {
      next = { ...s, phase: "paused" };
      message = "Session paused.";
    } else if (action === "resume" && s.phase === "paused") {
      next = { ...s, phase: "running" };
      message = "Session resumed.";
    } else if (
      s.phase === "paused" ||
      action === "resume" ||
      action === "pause"
    )
      return reject("This action is unavailable now.");
    else {
      const time =
        action === "tick"
          ? Math.min(s.time + (seconds ?? 0), rules.duration)
          : s.time;
      const update = rules.apply(s, action, time - s.time);
      if ("reject" in update) return reject(update.reject);
      const reason =
        time === rules.duration ? "timeout" : (update.finish ?? null);
      next = {
        ...s,
        ...update.fields,
        time,
        phase: reason ? "complete" : "running",
        reason,
      };
      message = reason === "timeout" ? "Time expired." : update.message;
    }
    if (s.events.length === maxEvents - 1 && !terminal(next)) {
      next = { ...next, phase: "complete", reason: "limit" };
      message += " Event limit reached.";
    }
    const event: EventRecord<A, E> = {
      action,
      key,
      ...(action === "tick" ? { seconds } : {}),
      seq: s.events.length + 1,
      time: next.time,
      message,
      ...rules.observation(next),
    };
    next = { ...next, events: [...s.events, event] };
    return { state: next, ok: true, message };
  }
  const contract = { ...rules.contract, engine: version, schema: 1 };
  function snapshot(s: State) {
    return {
      ...contract,
      commands: s.events.map(({ action, key, seconds }) => ({
        action,
        key,
        seconds,
      })),
    };
  }
  function replay(input: unknown): State {
    if (!input || typeof input !== "object") throw Error("Invalid snapshot");
    const raw = input as Record<string, unknown>;
    if (
      Object.entries(contract).some(([k, v]) => raw[k] !== v) ||
      !Array.isArray(raw.commands) ||
      raw.commands.length > maxEvents
    )
      throw Error("Incompatible snapshot");
    let s = initial();
    for (const cmd of raw.commands) {
      const result = transition(s, cmd);
      if (!result.ok || s === result.state)
        throw Error("Invalid event sequence");
      s = result.state;
    }
    return s;
  }
  function visibleEvents(s: State) {
    return s.events.filter(
      (e) =>
        e.action !== "tick" || e.time === rules.duration || e.seq === maxEvents,
    );
  }
  return {
    actions: rules.actions,
    initial,
    transition,
    visibleEvents,
    snapshot,
    replay,
    duration: rules.duration,
  };
}
