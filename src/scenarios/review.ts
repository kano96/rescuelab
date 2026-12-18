// Offline review only. Approval records must come from a trusted private register.
import { createHash } from "node:crypto";
import { isVersion, parseTraces } from "./traces";
type Row = Record<string, string>;
function row(input: unknown, keys: string[]): Row {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    Object.keys(input).length !== keys.length
  )
    throw Error("Invalid fields");
  const fields = input as Row;
  for (const key of keys)
    if (
      !Object.hasOwn(fields, key) ||
      typeof fields[key] !== "string" ||
      !fields[key].trim()
    )
      throw Error("Missing " + key);
  return fields;
}
function table(
  input: unknown,
  keys: string[],
  refs: Record<string, Set<string>> = {},
) {
  if (!Array.isArray(input) || !input.length) throw Error("Missing rows");
  const ids = new Set<string>();
  for (const item of input) {
    const record = row(item, ["id", ...keys, ...Object.keys(refs)]);
    if (ids.has(record.id)) throw Error("Duplicate ID");
    ids.add(record.id);
    for (const [field, allowed] of Object.entries(refs))
      if (!allowed.has(record[field]))
        throw Error("Unknown reference " + field);
  }
  return ids;
}
const scope = "observations,disclosures,actions,transitions,criteria,traces";
export function inspectCase(json: string) {
  const c = JSON.parse(json);
  if (
    !c ||
    c.schema !== 1 ||
    Object.keys(c).length !== 10 ||
    typeof c.id !== "string" ||
    !c.id.trim() ||
    !isVersion(c.version)
  )
    throw Error("Unsupported case");
  const source = table(c.sources, ["edition", "section"]);
  const action = table(c.actions, ["label"], { source });
  const observation = table(c.observations, ["unit", "initial"], { source });
  table(c.disclosures, ["rule"], { action, observation, source });
  const transition = table(c.transitions, ["timing", "change"], {
    action,
    observation,
    source,
  });
  const criterion = table(c.criteria, ["evidence"], { action, source });
  const paths = table(c.traces, ["expected", "terminal"], {
    transition,
    criterion,
    source,
  });
  if (
    paths.size !== 3 ||
    !["baseline", "adverse", "alternative"].every((id) => paths.has(id))
  )
    throw Error("Missing trace");
  return {
    id: String(c.id),
    version: String(c.version),
    scope,
    sha256: createHash("sha256").update(json).digest("hex"),
  };
}
export type ReviewBundle = Readonly<{
  content: string;
  traces: string;
  engine: string;
  model: string;
  rubric: string;
}>;
const hash = (input: string) =>
  createHash("sha256").update(input).digest("hex");
// Computing a manifest never grants approval. The trusted register is supplied separately.
export function reviewManifest(bundle: ReviewBundle) {
  const { content, traces, engine, model, rubric } = bundle;
  if (
    typeof content !== "string" ||
    typeof traces !== "string" ||
    ![engine, model, rubric].every(isVersion)
  )
    throw Error("Invalid review bundle");
  const inspected = inspectCase(content);
  const c = JSON.parse(content) as { actions: Row[]; criteria: Row[] };
  const trace = parseTraces(traces, {
    ...inspected,
    actions: c.actions.map((a) => a.id),
    criteria: c.criteria.map((c) => c.id),
  });
  const manifest = {
    ...inspected,
    engine,
    model,
    rubric,
    traceVersion: trace.version,
    traceHash: hash(traces),
  };
  return { ...manifest, bundleHash: hash(JSON.stringify(manifest)) };
}
export function eligibleForReviewExport(
  bundle: ReviewBundle,
  privateRecord: unknown,
) {
  try {
    const expected = reviewManifest(bundle);
    const approval = row(privateRecord, [
      ...Object.keys(expected),
      "status",
      "reviewRef",
    ]);
    return (
      approval.status === "approved" &&
      Object.entries(expected).every(([k, v]) => approval[k] === v)
    );
  } catch {
    return false;
  }
}

// Offline only. The caller supplies one current decision per ID from a
// separate trusted register. Never return the register or reviewer metadata.
export function selectPracticeCases(
  candidates: readonly ReviewBundle[],
  currentDecisions: ReadonlyMap<string, unknown>,
): string[] {
  const selected = new Set<string>();
  for (const bundle of candidates) {
    let id: string;
    try {
      id = inspectCase(bundle.content).id;
    } catch {
      continue;
    }
    if (eligibleForReviewExport(bundle, currentDecisions.get(id)))
      selected.add(bundle.content);
  }
  return [...selected];
}

// Project an explicit allowlist. No case payload or private fields cross this boundary.
export function guestCatalog(
  candidates: readonly ReviewBundle[],
  decisions: ReadonlyMap<string, unknown>,
) {
  return selectPracticeCases(candidates, decisions)
    .map((content) => {
      const { id, version } = inspectCase(content);
      return { id, version };
    })
    .filter(
      ({ id }) =>
        /^[a-z][a-z0-9-]{0,63}$/.test(id) &&
        id !== "ambulance-orientation" &&
        !id.startsWith("local-interview-"),
    );
}
