import {
  ambulance,
  notes,
  prompts,
  type Orientation,
} from "../engine/ambulance";
export type Entry = Orientation["events"][number];
export const groups = [
  "All",
  "Interview",
  "Equipment",
  "Notes",
  "Session",
] as const;
export type Group = (typeof groups)[number];
export function groupOf(event: Entry): Exclude<Group, "All"> {
  const id = event.action;
  if (id.startsWith("topic-") || prompts.some(([key]) => id === key))
    return "Interview";
  if (notes.some(([key]) => id === key)) return "Notes";
  if (
    ["start", "end", "resume", "pause", "abandon"].includes(id) ||
    (id === "tick" && event.time === ambulance.duration)
  )
    return "Session";
  return "Equipment";
}
export function stateAt(
  runtime: typeof ambulance,
  session: Orientation,
  seq: number,
) {
  if (!Number.isInteger(seq) || seq < 1 || seq > session.events.length)
    throw Error("Unknown event reference");
  const snapshot = runtime.snapshot(session);
  return runtime.replay({
    ...snapshot,
    commands: snapshot.commands.slice(0, seq),
  });
}
export const clock = (seconds: number) =>
  [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
