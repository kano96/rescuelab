import { createEngine } from "./engine";
export const channels = [
  ["hr", "Heart rate", "bpm"],
  ["spo2", "SpO₂", "%"],
  ["rr", "Respiratory rate", "breaths/min"],
  ["bp", "Blood pressure", "mmHg"],
  ["temp", "Temperature", "°C"],
] as const;
export const prompts = [
  ["name", "What should I call you?", "You can call me Mateo."],
  [
    "explain",
    "Would you like me to explain what I’m doing?",
    "Yes, please. One step at a time.",
  ],
  [
    "questions",
    "Do you have any questions for me?",
    "What does the monitor show?",
  ],
] as const;
export const notes = [
  ["scene", "Patient on a stretcher", ""],
  ["preference", "Patient prefers step-by-step explanations", "explain"],
  ["readings", "Monitor shows no readings", "inspect"],
] as const;
export type InterviewDraft = {
  title: string;
  version: string;
  hash: string;
  topics: readonly (readonly [string, string, string, string])[];
  reflection: string;
  context: string;
  source: string;
  reference: string;
};
export const topicId = (i: number) => `topic-${i}` as const;
type Item =
  | ReturnType<typeof topicId>
  | (typeof channels)[number][0]
  | (typeof prompts)[number][0]
  | (typeof notes)[number][0];
export type Channel = (typeof channels)[number][0];
type Sensor = "offline" | "connected" | "testing" | "complete" | "lost";
type Fields = {
  seen: readonly Item[];
  selected: Channel;
  sensors: Readonly<Record<Channel, Sensor>>;
  remaining: number;
};
// UI demonstration time only. Never derive a patient observation from this timer.
export const testSeconds = 4;
const controls = ["connect", "disconnect", "measure", "lose-signal"] as const;

export function available(seen: Fields["seen"], condition: string) {
  return (
    !condition ||
    (condition === "inspect"
      ? channels.some(([id]) => seen.includes(id))
      : seen.some((id) => id === condition))
  );
}
export function createOrientation(
  draft?: InterviewDraft,
  variant?: Readonly<{ id: string; version: string }>,
) {
  const runtime = createEngine({
    contract: {
      scenario: draft
        ? "local-interview-" + draft.hash
        : (variant?.id ?? "ambulance-orientation"),
      version: draft?.version ?? variant?.version ?? "1.1.0",
      rubric: null,
      seed: 0,
    },
    duration: 300,
    actions: [
      ...channels.map(([id]) => id),
      ...notes
        .filter(([id]) => !draft || id !== "preference")
        .map(([id]) => id),
      ...(draft
        ? draft.topics.map((_, i) => topicId(i))
        : prompts.map(([id]) => id)),
      ...controls,
    ],
    initial: (): Fields => ({
      seen: [],
      selected: "hr",
      remaining: 0,
      sensors: {
        hr: "offline",
        spo2: "offline",
        rr: "offline",
        bp: "offline",
        temp: "offline",
      },
    }),
    observation: ({ selected, sensors }) => ({ sensor: sensors[selected] }),
    apply({ seen, selected, sensors, remaining }, action, elapsed) {
      const fields: Fields = { seen, selected, sensors, remaining };
      const status = sensors[selected];
      const label = channels.find(([id]) => id === selected)![1];
      function change(sensor: Sensor, message: string) {
        return {
          fields: {
            ...fields,
            seen: seen.includes(selected) ? seen : [...seen, selected],
            sensors: { ...sensors, [selected]: sensor },
            remaining: sensor === "testing" ? testSeconds : 0,
          },
          message: label + " • Demo • " + message,
        };
      }
      switch (action) {
        case "tick":
          if (remaining && elapsed >= remaining)
            return change("complete", "Test complete. No patient data.");
          return {
            fields: { ...fields, remaining: Math.max(0, remaining - elapsed) },
            message: "Clock advanced.",
          };
        case "connect":
          if (status !== "offline" && status !== "lost")
            return { reject: "Sensor already connected." };
          return change("connected", "Virtual sensor connected.");
        case "disconnect":
          if (status === "offline")
            return { reject: "Sensor already disconnected." };
          return change(
            "offline",
            remaining
              ? "Test cancelled. Sensor disconnected."
              : "Sensor disconnected.",
          );
        case "lose-signal":
          if (status === "offline" || status === "lost")
            return { reject: "Connect the sensor first." };
          return change("lost", "Test signal lost. Reconnect the sensor.");
        case "measure":
          if (status !== "connected" && status !== "complete")
            return { reject: "A connected idle sensor is required." };
          return change("testing", "Measurement test started.");
      }
      const channel = channels.find(([id]) => id === action);
      if (channel) {
        if (remaining)
          return { reject: "Finish or disconnect the current test first." };
        if (action === selected && seen.includes(action))
          return { reject: "Channel already selected." };
        return {
          fields: {
            ...fields,
            selected: channel[0],
            seen: seen.includes(action) ? seen : [...seen, action],
          },
          message: channel[1] + " • Not measured",
        };
      }
      if (seen.includes(action)) return { reject: "Already in the log." };
      const topic = draft?.topics.find((_, i) => topicId(i) === action);
      if (topic)
        return {
          fields: { ...fields, seen: [...seen, action] },
          message: "Interview • " + topic[0],
        };
      const note = notes.find(([id]) => id === action);
      const prompt = prompts.find(([id]) => id === action);

      if (note && !available(seen, note[2]))
        return { reject: "Observation unavailable." };
      const message = note
        ? "Recorded • " + note[1]
        : prompt
          ? prompt[1] + " “" + prompt[2] + "”"
          : "Unavailable.";
      return { fields: { ...fields, seen: [...seen, action] }, message };
    },
  });
  type State = ReturnType<typeof runtime.initial>;
  return {
    ...runtime,
    visibleEvents(state: State) {
      return state.events.filter(
        (event, index) =>
          event.action !== "tick" ||
          (event.sensor === "complete" &&
            state.events[index - 1]?.sensor === "testing") ||
          (index === state.events.length - 1 && state.phase === "complete"),
      );
    },
  };
}
export const ambulance = createOrientation();
export type Orientation = ReturnType<typeof ambulance.initial>;
