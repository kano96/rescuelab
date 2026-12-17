import { replay, snapshot, transition, type State } from "../engine/engine";
export const storageKey = "rescuelab:ridge";
export function restore(raw: string): State {
  if (raw.length > 64000) throw Error("Invalid size");
  const state = replay(JSON.parse(raw));
  if (state.phase === "ready" || state.phase === "abandoned")
    throw Error("Unavailable attempt");
  if (state.phase !== "running") return state;
  const result = transition(state, {
    action: "pause",
    key: "restore-" + state.events.length,
  });
  if (!result.ok) throw Error("Cannot resume safely");
  return result.state;
}
export function save(storage: Storage, state: State | null) {
  if (!state || state.phase === "abandoned") storage.removeItem(storageKey);
  else storage.setItem(storageKey, JSON.stringify(snapshot(state)));
}
