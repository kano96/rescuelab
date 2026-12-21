import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { checkSubmission, submissionFails } from "../scripts/submission";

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

const required = ["Scenario", "Pilot", "Usage", "Gross", "Credits", "Net", "Rights", "App", "Repo", "Video"];

function simulateForm(placeholder?: string) {
  const values = required.map((field, index) =>
    placeholder ?? (index >= 7 ? "https://example.invalid/" + field : "synthetic-only"));
  return inspect((text, file) => {
    if (file.endsWith("HANDOFF.md"))
      return text.replace(/^\| (\w+) \|[^|]*\|/gm, (line, field) => {
        const i = required.indexOf(field);
        return i < 0 ? line : "| " + field + " | " + values[i] + " |";
      });
    if (file.endsWith("ARTICLE.md")) return text + "\n" + values.slice(7).join("\n");
    return text;
  });
}

test("Strict mode rejects blanks and mixed-case placeholders in every field", () => {
  for (const marker of ["", "   ", " OPEN ", " open ", "\tTbD ", "tOdO", " TODO "]) {
    const result = simulateForm(marker);
    assert.deepEqual(result.pending, required, marker);
    assert.ok(submissionFails(result, true));
  }
});

test("Only a complete synthetic form passes strict structure checks", () => {
  const complete = simulateForm();
  assert.deepEqual(complete.errors, []);
  assert.deepEqual(complete.pending, []);
  assert.equal(submissionFails(complete, true), false);
  const incomplete = simulateForm("OPEN");
  assert.equal(submissionFails(incomplete, false), false);
  assert.ok(submissionFails({ ...complete, errors: ["broken link"] }, true));
});
