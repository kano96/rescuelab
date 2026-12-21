import { createEngine } from "./engine";

type Rule = { label: string; groups: string[][]; before: number };
type Item = { id: string; label: string; source: string };
type Choice = Item & {
  detail: string;
  group: string;
  after: string;
  until: number;
};
type Channel = Item & {
  short: string;
  value: string;
  method: string;
  condition: string;
};
type Profile = {
  name: string;
  level: string;
  scope: string;
  target: string;
  limit: string;
  prompt: string;
  rules: Rule[];
};
export type Workshop = {
  version: string;
  title: string;
  context: string;
  objective: string;
  limits: string;
  opening: string;
  scene: string;
  reflection: string;
  duration: number;
  deadline: number;
  profiles: Profile[];
  actions: Choice[];
  channels: Channel[];
  initial: string[];
  critical: string[];
  interview: string;
  manual: string;
  pulseLabel: string;
  warning: string;
  safety: string;
  rules: Rule[];
  notes: string[];
  paths: string[];
  sources: string[];
  sourceHash: string;
};
const obj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const strings = (v: unknown): v is string[] =>
  Array.isArray(v) &&
  v.length > 0 &&
  v.every(
    (s) => typeof s === "string" && s.trim().length > 0 && s.length < 1500,
  );
const text = (v: Record<string, unknown>, keys: string) =>
  strings(keys.split(" ").map((k) => v[k]));
export function validWorkshop(v: unknown): v is Workshop {
  if (
    !obj(v) ||
    !text(
      v,
      "version title context objective limits opening scene reflection interview manual pulseLabel warning safety sourceHash",
    ) ||
    typeof v.duration !== "number" ||
    !Number.isSafeInteger(v.duration) ||
    v.duration < 1 ||
    v.duration > 400 ||
    typeof v.deadline !== "number" ||
    !Number.isSafeInteger(v.deadline) ||
    v.deadline < 1 ||
    v.deadline >= v.duration
  )
    return false;
  const { actions, channels, profiles, duration } = v;
  const ids = new Set<string>();
  const items = (list: unknown, keys: string) =>
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= 100 &&
    list.every((x) => {
      if (
        !obj(x) ||
        !text(x, keys) ||
        typeof x.id !== "string" ||
        !/^[a-z][a-z0-9]{0,31}$/.test(x.id) ||
        ids.has(x.id) ||
        [
          "start",
          "pause",
          "end",
          "resume",
          "tick",
          "abandon",
          "pulse",
          "constructor",
        ].includes(x.id)
      )
        return false;
      ids.add(x.id);
      return true;
    });
  if (
    !items(channels, "id label short value method condition source") ||
    !ids.has(String(v.manual)) ||
    !items(actions, "id label detail group source") ||
    !Array.isArray(actions) ||
    !actions.every(
      (a) =>
        Number.isInteger(a.until) &&
        a.until >= 0 &&
        a.until <= duration &&
        (a.after === "" || ids.has(a.after)),
    )
  )
    return false;
  ids.add("pulse");
  const refs = (list: unknown) =>
    strings(list) && list.every((x) => ids.has(x));
  const rules = (list: unknown) =>
    Array.isArray(list) &&
    list.length > 0 &&
    list.every(
      (x) =>
        obj(x) &&
        text(x, "label") &&
        typeof x.before === "number" &&
        Number.isInteger(x.before) &&
        x.before >= 0 &&
        x.before <= duration &&
        Array.isArray(x.groups) &&
        x.groups.length &&
        x.groups.every(refs),
    );
  return (
    strings(v.notes) &&
    strings(v.paths) &&
    strings(v.sources) &&
    refs(v.initial) &&
    refs(v.critical) &&
    rules(v.rules) &&
    Array.isArray(profiles) &&
    profiles.length > 0 &&
    profiles.every(
      (p) =>
        obj(p) &&
        text(p, "name level scope target limit prompt") &&
        rules(p.rules),
    )
  );
}
type Fields = {
  seen: string[];
  readings: Record<string, string>;
  elapsed: number;
  late: boolean;
};
export function workshopRuntime(
  data: Workshop,
  profile: number,
  revision: string,
) {
  const actions = new Map(data.actions.map((a) => [a.id, a]));
  const channels = new Map(data.channels.map((c) => [c.id, c]));
  const selected = data.profiles[profile];
  if (!selected) throw Error("Invalid profile");
  const runtime = createEngine({
    contract: {
      scenario: "local-" + revision + "-" + profile,
      version: data.version,
      seed: 0,
      rubric: null,
    },
    duration: data.duration,
    actions: [
      ...actions.keys(),
      ...channels.keys(),
      "pulse",
      ...data.channels.map((c) => "lost-" + c.id),
    ],
    initial: (): Fields => ({
      seen: [],
      readings: {},
      elapsed: 0,
      late: false,
    }),
    observation: (model) => ({ late: model.late }),
    apply(model, action: string, elapsed) {
      const seen = model.seen;
      if (action === "tick") {
        const time = model.elapsed + elapsed;
        const late =
          model.late ||
          (time >= data.deadline &&
            !data.initial.some((id) => seen.includes(id)));
        return {
          fields: { ...model, elapsed: time, late },
          message: late && !model.late ? data.warning : "",
        };
      }
      const choice = actions.get(action);
      if (choice) {
        if (
          model.elapsed > choice.until ||
          (choice.after && !seen.includes(choice.after)) ||
          (choice.group === data.interview && seen.includes(action))
        )
          return { reject: "Acción no disponible." };
        return {
          fields: { ...model, seen: [...seen, action] },
          message: choice.detail,
        };
      }
      const lost = action.startsWith("lost-");
      const id = lost
        ? action.slice(5)
        : action === "pulse"
          ? data.manual
          : action;
      const channel = channels.get(id);
      if (
        !channel ||
        (lost && (!model.readings[id] || model.readings[id] === "lost"))
      )
        return { reject: "Medición no disponible." };
      return {
        fields: {
          ...model,
          seen: [...seen, action],
          readings: { ...model.readings, [id]: lost ? "lost" : channel.value },
        },
        message: lost ? "— Sin señal" : channel.value,
      };
    },
  });
  function review(state: ReturnType<typeof runtime.initial>) {
    const events = state.events;
    const criteria = [...data.rules, ...selected.rules].map((rule) => {
      const evidence = rule.groups.map((group) =>
        events.find((e) => group.includes(e.action)),
      );
      const count = evidence.filter(Boolean).length;
      const met = evidence.every(
        (e) => e && (!rule.before || e.time < rule.before),
      );
      return {
        label: rule.label,
        status: met ? "Logrado" : count ? "Parcial" : "Omitido",
        evidence: evidence.flatMap((e) => (e ? [e] : [])),
      };
    });
    const exclusive =
      state.seen.length > 0 &&
      state.seen.every((id) => actions.get(id)?.group === data.interview);
    return {
      criteria,
      critical:
        exclusive &&
        state.reason === "timeout" &&
        !data.critical.some((id) => state.seen.includes(id)),
    };
  }
  function describe(id: string) {
    const choice = actions.get(id);
    if (choice) return { label: choice.label, source: choice.source };
    const c = channels.get(
      id === "pulse" ? data.manual : id.replace(/^lost-/, ""),
    );
    if (c)
      return {
        label:
          c.short +
          " · " +
          (id === "pulse"
            ? data.pulseLabel
            : id.startsWith("lost-")
              ? "Pérdida de señal"
              : c.method),
        source: "Medición",
      };
    return { label: "Aviso", source: "Simulador" };
  }
  return { ...runtime, review, describe };
}
