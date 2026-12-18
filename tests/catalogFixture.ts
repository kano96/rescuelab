import { guestCatalog, reviewManifest } from "../src/scenarios/review";
export const sample = {
  schema: 1,
  id: "fixture",
  version: "1.0.0",
  sources: [{ id: "s", edition: "fixture", section: "A" }],
  actions: [{ id: "a", source: "s", label: "toggle" }],
  observations: [{ id: "o", initial: "off", unit: "flag", source: "s" }],
  disclosures: [
    { id: "d", action: "a", observation: "o", rule: "show", source: "s" },
  ],
  transitions: [
    {
      id: "t",
      action: "a",
      observation: "o",
      timing: "on toggle",
      change: "on",
      source: "s",
    },
  ],
  criteria: [{ id: "c", action: "a", source: "s", evidence: "toggle event" }],
  traces: ["baseline", "adverse", "alternative"].map((id) => ({
    id,
    source: "s",
    transition: "t",
    criterion: "c",
    expected: "on",
    terminal: "end",
  })),
};

export function pack(id: string) {
  const path = {
    steps: [
      { seq: 1, action: "start", time: 0, visible: null, message: "start" },
      { seq: 2, action: "a", time: 0, visible: "on", message: "switch on" },
      { seq: 3, action: "end", time: 0, visible: "on", message: "end" },
    ],
    terminal: "end",
    score: 100,
    evidence: { c: 2 },
  };
  return {
    content: JSON.stringify({ ...sample, id }),
    traces: JSON.stringify({
      id,
      caseVersion: sample.version,
      version: "1.0.0",
      schema: 1,
      timeUnit: "seconds",
      paths: { baseline: path, adverse: path, alternative: path },
    }),
    engine: "1.0.0",
    model: "1.0.0",
    rubric: "1.0.0",
  };
}

export function rehearsalCatalog() {
  const current = pack("m3b-synthetic");
  const withdrawn = pack("m3b-withdrawn");
  const stale = pack("m3b-stale");
  const record = { status: "approved", reviewRef: "test-only-reviewer-marker" };
  return guestCatalog(
    [
      current,
      current,
      withdrawn,
      pack("m3b-missing"),
      {
        ...stale,
        content: stale.content.replace("toggle", "test-only-rejected-marker"),
      },
    ],
    new Map([
      ["m3b-synthetic", { ...reviewManifest(current), ...record }],
      [
        "m3b-withdrawn",
        { ...reviewManifest(withdrawn), ...record, status: "withdrawn" },
      ],
      ["m3b-stale", { ...reviewManifest(stale), ...record }],
    ]),
  );
}
