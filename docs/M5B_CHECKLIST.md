# M5B local release checklist

2026-12-21 · Hold public release. PASS applies only to the named check and revision. FAIL records an observed failure. UNVERIFIED means evidence is missing. Copy this matrix for each candidate and reset its results before retesting.

## Clean candidate 71910b40e694b5ac102584565303a41ef61ececc

| Check | Result | Evidence and next action |
|---|---|---|
| Restricted offline cache | FAIL | Missing zod-validation-error 4.0.2. Use a populated offline cache in a fresh directory. |
| Windows user cache | PASS | Fresh Git archive without node_modules or private workshop. Node 24.24.0, npm 11.21.3, 358 packages installed offline. |
| Candidate QA | PASS | Lint, types, 30 tests, ordinary and isolated builds, 13 isolated and 27 ordinary Chrome checks. |
| Isolation | PASS | Ordinary student page and API returned 404, catalog empty, workshop inaccessible. No known markers across 56 ordinary and 75 isolated files. Targeted scan only. |
| Firefox 162.0.1 | PASS | Headless Gecko, 390 px, reduced motion. Guest start, question, dark theme, pause, resume, end, debrief, retry and sensor connection. No horizontal overflow observed. Scripted clicks in a local frame. |
| Physical phone and screen reader | UNVERIFIED | Use the [technical sheet](M3A_USABILITY.md#performance-follow-up) and speech protocol. Collect five warm pairs on a representative phone. Desktop automation cannot verify touch or speech. |
| Pilot | UNVERIFIED | [Anonymous sheet](M3A_USABILITY.md#blank-observation-sheet) ready. Obtain recruitment approval and consent first. |

Export with `git archive --format=zip -o snapshot.zip 71910b4` outside the source tree using Git's -C option or an absolute output path. Extract to a fresh directory. Run `npm ci --offline --no-audit --no-fund`, then lint, typecheck, test, test:catalog, review:assets and test:e2e via npm run. Repeat the Firefox sequence separately. Use a Git checkout for the additional verify:local rollback exercise.

## M5B revision b6cd99e

See the [commit record](evidence/LOG.md#m5b-exit-and-m6-readiness). The first row records pre-commit checks. Only the 34 tests, comparison and inventory were repeated on the committed tree.

| Check | Result | Evidence and next action |
|---|---|---|
| Local tools | PASS | Lint, types, 34 tests, production build and scan of 56 ordinary files. Repeat clean browser QA after committing. |
| Synthetic comparison | PASS | Baseline, adverse and alternative matched. Tests cover missing expectations, version and byte changes and first divergence. |
| Dependency inventory | PASS | 448 lock entries excluding root, including optional and platform variants. Installed count varies by platform. |
| Advisory status | UNVERIFIED | No dated advisory database available in this run. Check a current authorized source before release and record its date, findings, fixes and retest. |

Run `npm run review:release` from the repository root. Use only the new directory printed by the command. Keep comparison.txt and inventory.json together with the revision and working tree status locally. A missing file or nonzero exit blocks acceptance. Each event pair lists the action, elapsed time, duration when applicable, disclosed signal, message and linked criteria. Final pairs include reason, score and event references. Null means no supporting event. Review any changed contract and fixture independently before changing the pins in scripts/handoff.ts. Never substitute clinical material.

The archived lock SHA-256 was `b8adbed4f0c6c7380e4477acdcae767a61c65f525bcfeaa995d8fa1776d54089`. After CRLF normalization it matches the working lock `a831e9a58750890158d35819c4de012bebe2c46a6e25983aa7423c494f083bae`. The trace file also matched after normalization. M5B pins LF for both. npm warned about deprecated ESLint 9.39.5 and the esbuild 0.28.2 postinstall policy. Review both before upgrading or allowing scripts. No permission changes were made.

## Remaining local checks

1. **PASS** for the [clean b6cd99e rehearsal](evidence/LOG.md#m6a-local-rehearsal). Both Chrome suites and a timed Firefox guest route passed. The lock digest and three synthetic paths matched.
2. Complete the physical phone and screen reader checks above. Record defects and repeat affected tasks after fixes.
3. Resolve the advisory evidence gap above. Record the dated source and disposition of each relevant finding.

## Open gates across both revisions

- **UNVERIFIED clinical release.** Obtain private signed approval for the exact case, sources, transitions, expected paths and rubric. Recheck the approved version against the engine. The radio rehearsal cannot establish clinical validity.
- **UNVERIFIED hosted security and cost.** The 100-record rehearsal capacity includes pending and completed attempts. Test request throttling separately. Verify service quotas, plan, usage, cost controls and hosted guest isolation only after owner authorization.
- **UNVERIFIED T13 and final release.** Confirm retention and owner-only access or obtain explicit deferral. Resolve any security and usability blockers, rerun affected tests and complete the contest checklist. T05 remains deferred and the Dec 24 preview is at risk.
