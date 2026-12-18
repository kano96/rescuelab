// Offline review only. Approval records must come from a trusted private register.
import { createHash } from "node:crypto";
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
    typeof c.version !== "string" ||
    !/^\d+\.\d+\.\d+$/.test(c.version)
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
export function eligibleForReviewExport(json: string, privateRecord: unknown) {
  try {
    const expected = inspectCase(json);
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
  candidates: readonly string[],
  currentDecisions: ReadonlyMap<string, unknown>,
): string[] {
  const selected = new Set<string>();
  for (const json of candidates) {
    let id: string;
    try {
      id = inspectCase(json).id;
    } catch {
      continue;
    }
    if (eligibleForReviewExport(json, currentDecisions.get(id)))
      selected.add(json);
  }
  return [...selected];
}
