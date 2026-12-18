import { type Session, type Runtime } from "../engine/engine";
export function checkpoint<State extends Session<string, object>>(
  engine: Runtime<State>,
  storageKey: string,
) {
  const { transition, replay, snapshot } = engine;
  function restore(raw: string): State {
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
  function save(storage: Storage, state: State | null) {
    if (!state || state.phase === "abandoned") storage.removeItem(storageKey);
    else storage.setItem(storageKey, JSON.stringify(snapshot(state)));
  }
  return { restore, save };
}
