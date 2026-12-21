import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { checkSubmission } from "../scripts/submission";

function inspect(edit: (text: string, name: string) => string | undefined) {
  return checkSubmission(file => {
    if (!existsSync(file)) return;
    return edit(/\.(md|vtt)$/.test(file) ? readFileSync(file,"utf8") : "present", file);
  });
}

test("Submission draft distinguishes local checks from pending fields", () => {
  const result = inspect((text, name) => name.endsWith("HANDOFF.md") ? text.replace(/\| App \|.*$/m,"| App | OPEN |") : text);
  assert.deepEqual(result.errors, []);
  assert.ok(result.pending.includes("App"));
  assert.ok(result.words >= 500 && result.seconds < 180);
});

test("Missing files and invalid fragments fail the local check", () => {
  const result = inspect((text,name) => name.endsWith("ARTICLE.md") ? undefined :
    name === "README.md" ? text + "\n[bad](#unknown-heading-test)" : text);
  assert.ok(result.errors.some(s => s.includes("Missing docs/M6A_ARTICLE")));
  assert.ok(result.errors.some(s => s.includes("unknown-heading-test")));
});

test("Caption overlap and changed dialogue fail even with the same number of cues", () => {
  const result = inspect((text,name) => name.endsWith(".vtt") ?
    text.replace("00:00:05.000 -->", "00:00:02.000 -->").replace("RescueLab","Changed") : text);
  assert.ok(result.errors.some(s => s.includes("Invalid cue")));
  assert.ok(result.errors.includes("Caption/script mismatch"));
});

test("Missing disclosure and short article are rejected", () => {
  const result = inspect((text,name) => name.endsWith("ARTICLE.md") ? "Short" :
    text.replace("#AWSAmplifyCompetition", ""));
  assert.ok(result.errors.includes("Missing video disclosure"));
  assert.ok(result.errors.includes("Article below 500 words"));
});
