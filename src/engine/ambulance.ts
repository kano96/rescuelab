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
type Item =
  | (typeof channels)[number][0]
  | (typeof prompts)[number][0]
  | (typeof notes)[number][0];
type Fields = { seen: readonly Item[] };
export function available(seen: Fields["seen"], condition: string) {
  return (
    !condition ||
    (condition === "inspect"
      ? channels.some(([id]) => seen.includes(id))
      : seen.some((id) => id === condition))
  );
}
export const ambulance = createEngine({
  contract: {
    scenario: "ambulance-orientation",
    version: "1.0.0",
    rubric: null,
    seed: 0,
  },
  duration: 300,
  actions: [...channels, ...prompts, ...notes].map(([id]) => id),
  initial: (): Fields => ({ seen: [] }),
  observation: () => ({}),
  apply({ seen }, action) {
    if (action === "tick")
      return { fields: { seen }, message: "Clock advanced." };
    if (seen.includes(action)) return { reject: "Already in the log." };
    const note = notes.find(([id]) => id === action);
    const prompt = prompts.find(([id]) => id === action);
    const channel = channels.find(([id]) => id === action);
    if (note && !available(seen, note[2]))
      return { reject: "Observation unavailable." };
    const message = note
      ? "Recorded • " + note[1]
      : prompt
        ? prompt[1] + " “" + prompt[2] + "”"
        : channel?.[1] + " • Not measured";
    return { fields: { seen: [...seen, action] }, message };
  },
});
