import { isDeepStrictEqual } from "node:util";
import type { TracePath } from "./traces";

export function comparePath(expected: TracePath, actual: TracePath) {
  for (
    let index = 0;
    index < Math.max(expected.steps.length, actual.steps.length);
    index++
  ) {
    const want = expected.steps[index],
      got = actual.steps[index];
    if (!want || !got)
      return {
        step: index + 1,
        field: "event",
        expected: want ?? null,
        actual: got ?? null,
      };
    for (const field of [
      "seq",
      "action",
      "seconds",
      "time",
      "visible",
      "message",
    ] as const)
      if (want[field] !== got[field])
        return {
          step: index + 1,
          field,
          expected: want[field] ?? null,
          actual: got[field] ?? null,
        };
  }
  for (const field of ["terminal", "score", "evidence"] as const)
    if (!isDeepStrictEqual(expected[field], actual[field]))
      return {
        step: null,
        field,
        expected: expected[field],
        actual: actual[field],
      };
  return null;
}
