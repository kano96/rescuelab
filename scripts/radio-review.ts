import { createHash } from "node:crypto";
import { radio, evaluate, version } from "../src/engine/radio";
import { ridge } from "../src/scenarios/ridge";
import { comparePath } from "../src/scenarios/compare";
import {
  parseTraces,
  pathNames,
  type TracePath,
} from "../src/scenarios/traces";

export function radioReport(json: string) {
  const contract = radio.snapshot(radio.initial());
  const traces = parseTraces(json, {
    id: ridge.id,
    version: ridge.version,
    actions: radio.actions,
    criteria: ridge.criteria.map((c) => c.action),
  });
  const results = pathNames.map((name) => {
    const expected = traces.paths[name];
    let state = radio.initial();
    let rejected;
    for (const { action, seconds, seq } of expected.steps) {
      const result = radio.transition(state, {
        action,
        seconds,
        key: "review-" + seq,
      });
      if (!result.ok) {
        rejected = {
          step: seq,
          field: "command",
          expected: action,
          actual: result.message,
        };
        break;
      }
      state = result.state;
    }
    const replay = radio.replay(radio.snapshot(state));
    const rubric = evaluate(replay);
    const actual: TracePath = {
      steps: replay.events.map(
        ({ seq, action, seconds, time, signal, message }) => ({
          seq,
          action,
          seconds,
          time,
          visible: signal,
          message,
        }),
      ),
      terminal: replay.reason ?? "unfinished",
      score: rubric?.score ?? -1,
      evidence: Object.fromEntries(
        (rubric?.criteria ?? []).map((c) => [c.action, c.event?.seq ?? null]),
      ),
    };
    const mismatch = comparePath(expected, actual);
    const difference =
      rejected && mismatch?.step === rejected.step ? rejected : mismatch;
    return {
      name,
      passed: !difference && rubric !== null,
      difference,
      expected,
      actual,
    };
  });
  return {
    fixture: contract.scenario,
    caseVersion: contract.version,
    engine: version,
    model: ridge.version,
    rubric: contract.rubric,
    traceVersion: traces.version,
    traceHash: createHash("sha256").update(json).digest("hex"),
    timeUnit: traces.timeUnit,
    results,
  };
}
