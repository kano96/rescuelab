import { ridge as rules } from "../scenarios/ridge";

export const version = "1.0.0";
export const actions = [
  "start",
  "tick",
  "pause",
  "resume",
  "scan",
  "status",
  "channel",
  "unknown",
  "blue",
  "amber",
  "verify",
  "end",
  "abandon",
] as const;
export type Action = (typeof actions)[number];
export type Command = Readonly<{
  action: Action;
  key: string;
  seconds?: number;
}>;
export type Entry = Command &
  Readonly<{
    seq: number;
    time: number;
    message: string;
    signal: number | null;
  }>;
type Phase = "ready" | "running" | "paused" | "complete" | "abandoned";
type Reason = "verified" | "timeout" | "manual" | "abandoned" | "limit" | null;
export type State = Readonly<{
  phase: Phase;
  time: number;
  signal: number;
  scanned: boolean;
  band: "blue" | "amber" | null;
  reason: Reason;
  events: readonly Entry[];
}>;
export const initial = (): State => ({
  phase: "ready",
  time: 0,
  signal: rules.initial,
  scanned: false,
  band: null,
  reason: null,
  events: [],
});
export const observed = (s: State) => (s.scanned ? s.signal : null);
export const terminal = (s: State) =>
  s.phase === "complete" || s.phase === "abandoned";
export const visibleEvents = (s: State) =>
  s.events.filter(
    (e) => e.action !== "tick" || e.time === rules.duration || e.seq === 500,
  );

function valid(cmd: unknown): cmd is Command {
  if (!cmd || typeof cmd !== "object") return false;
  const { key, action, seconds } = cmd as Command;
  return (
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

export function transition(s: State, input: unknown) {
  const reject = (message: string) => ({ state: s, ok: false, message });
  if (!valid(input)) return reject("Invalid command.");
  const { action, key, seconds } = input;
  const earlier = s.events.find((e) => e.key === key);
  if (earlier)
    return earlier.action === action && earlier.seconds === seconds
      ? { state: s, ok: true, message: earlier.message }
      : reject("Command ID already used.");
  if (terminal(s)) return reject("This attempt has ended.");
  let next = { ...s };
  let message: string;
  if (action === "start" && s.phase === "ready") {
    next.phase = "running";
    message = "Session started.";
  } else if (s.phase === "ready" || action === "start")
    return reject("Invalid start.");
  else if (action === "abandon") {
    next.phase = "abandoned";
    next.reason = "abandoned";
    message = "Session abandoned.";
  } else if (action === "end") {
    next.phase = "complete";
    next.reason = "manual";
    message = "Session ended early.";
  } else if (action === "resume" && s.phase === "paused") {
    next.phase = "running";
    message = "Session resumed.";
  } else if (s.phase === "paused" || action === "resume")
    return reject("This action is unavailable now.");
  else
    switch (action) {
      case "pause":
        next.phase = "paused";
        message = "Session paused.";
        break;
      case "tick": {
        next.time = Math.min(s.time + (seconds ?? 0), rules.duration);
        const delta = next.time - s.time;
        next.signal =
          s.band === rules.channel
            ? Math.min(100, s.signal + delta * rules.gain)
            : Math.max(
                rules.floor,
                s.signal - delta * (s.band === "blue" ? 2 : 1),
              );
        message = "Clock advanced.";
        if (next.time === rules.duration) {
          next.phase = "complete";
          next.reason = "timeout";
          message = "Time expired.";
        }
        break;
      }
      case "scan":
        if (s.scanned) return reject("The relay is already visible.");
        next.scanned = true;
        message = "Relay scanned. Receiver is offline.";
        break;
      case "amber":
      case "blue":
        if (!s.scanned) return reject("Scan the relay before tuning.");
        if (s.band === action)
          return reject("That channel is already selected.");
        next.band = action;
        message =
          action === "amber"
            ? "Amber selected. Signal rising."
            : "Blue selected. Signal falling.";
        break;
      case "verify":
        if (!s.scanned || s.band !== rules.channel || s.signal < rules.target)
          return reject(
            "Ping failed. Match the channel and reach 80 signal points.",
          );
        next.phase = "complete";
        next.reason = "verified";
        message = "Test ping received. Link verified.";
        break;
      case "status":
      case "channel":
      case "unknown":
        message =
          action === "status" && s.band === "amber"
            ? "We have a carrier on Amber. Check your signal before sending the ping."
            : rules.facts[action];
        break;
      default:
        return reject("Unsupported action.");
    }
  if (s.events.length === 499 && !terminal(next)) {
    next.phase = "complete";
    next.reason = "limit";
    message += " Event limit reached.";
  }
  const event: Entry = {
    action,
    key,
    ...(action === "tick" ? { seconds } : {}),
    seq: s.events.length + 1,
    time: next.time,
    message,
    signal: observed(next),
  };
  next = { ...next, events: [...s.events, event] };
  return { state: next, ok: true, message };
}
export function evaluate(s: State) {
  if (s.phase !== "complete") return null;
  const criteria = rules.criteria.map((c) => ({
    ...c,
    event: s.events.find((e) => e.action === c.action),
  }));
  return {
    criteria,
    score: Math.round(
      (100 * criteria.filter((c) => c.event).length) / criteria.length,
    ),
  };
}

const contract = {
  scenario: rules.id,
  version: rules.version,
  engine: version,
  rubric: rules.rubric,
  seed: rules.seed,
  schema: 1,
};
export function snapshot(s: State) {
  return {
    ...contract,
    commands: s.events.map(({ action, key, seconds }) => ({
      action,
      key,
      seconds,
    })),
  };
}
export function replay(input: unknown): State {
  if (!input || typeof input !== "object") throw Error("Invalid snapshot");
  const raw = input as Record<string, unknown>;
  if (
    Object.entries(contract).some(([k, v]) => raw[k] !== v) ||
    !Array.isArray(raw.commands) ||
    raw.commands.length > 500
  )
    throw Error("Incompatible snapshot");
  let s = initial();
  for (const cmd of raw.commands) {
    const result = transition(s, cmd);
    if (!result.ok || s === result.state) throw Error("Invalid event sequence");
    s = result.state;
  }
  return s;
}
