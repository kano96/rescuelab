import { ridge as rules } from "../scenarios/ridge";
import { createEngine } from "./engine";
export { version, terminal } from "./engine";
type Fields = {
  signal: number;
  scanned: boolean;
  band: "blue" | "amber" | null;
};
export const observed = (s: Readonly<Fields>) => (s.scanned ? s.signal : null);
const actions = [
  "scan",
  "status",
  "channel",
  "unknown",
  "blue",
  "amber",
  "verify",
] as const;
export const radio = createEngine({
  contract: {
    scenario: rules.id,
    version: rules.version,
    rubric: rules.rubric,
    seed: rules.seed,
  },
  duration: rules.duration,
  actions,
  initial: (): Fields => ({
    signal: rules.initial,
    scanned: false,
    band: null,
  }),
  observation: (s) => ({ signal: observed(s) }),
  apply(s, action, delta) {
    const next = { signal: s.signal, scanned: s.scanned, band: s.band };
    let message: string;
    switch (action) {
      case "tick": {
        next.signal =
          s.band === rules.channel
            ? Math.min(100, s.signal + delta * rules.gain)
            : Math.max(
                rules.floor,
                s.signal - delta * (s.band === "blue" ? 2 : 1),
              );
        message = "Clock advanced.";
        break;
      }
      case "scan":
        if (s.scanned) return { reject: "The relay is already visible." };
        next.scanned = true;
        message = "Relay scanned. Receiver is offline.";
        break;
      case "amber":
      case "blue":
        if (!s.scanned) return { reject: "Scan the relay before tuning." };
        if (s.band === action)
          return { reject: "That channel is already selected." };
        next.band = action;
        message =
          action === "amber"
            ? "Amber selected. Signal rising."
            : "Blue selected. Signal falling.";
        break;
      case "verify":
        if (!s.scanned || s.band !== rules.channel || s.signal < rules.target)
          return {
            reject:
              "Ping failed. Match the channel and reach 80 signal points.",
          };
        return {
          fields: next,
          finish: "verified",
          message: "Test ping received. Link verified.",
        };
      case "status":
      case "channel":
      case "unknown":
        message =
          action === "status" && s.band === "amber"
            ? "We have a carrier on Amber. Check your signal before sending the ping."
            : rules.facts[action];
        break;
    }
    return { fields: next, message };
  },
});
export const { initial, transition, visibleEvents, snapshot, replay } = radio;
export type State = ReturnType<typeof initial>;
export type Action = State["events"][number]["action"];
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
