# Clinical review worksheet

Copy this blank form into private storage. Keep completed forms, draft cases and reviewer identities outside the repository. Use fictional content only. Mark unresolved items OPEN.

## Review record

- Case ID, case version, schema, engine, model, rubric and trace versions
- Reviewer qualification, scope, private reference, review date and limitations
- Exact SHA-256 of each UTF-8 JSON input (case and trace file), combined manifest hash and decision (draft, approved or withdrawn)
- Optional public attribution consent, recorded separately from content approval
- Confirm that all approved practice text and rules may be inspected by learners. The owner accepts browser visibility for educational practice. Keep private references, review decisions and drafts outside the browser.

## First reviewer meeting

1. Confirm qualifications, availability, intended learner level, setting and jurisdiction. Agree on a single fictional case and the scope of review. Record excluded decisions.
2. Ask for source titles, editions, sections and limitations. Have the reviewer specify starting observations, units, what stays hidden, and exactly when it can be disclosed.
3. Walk through each path below. Identify acceptable alternatives, missing evidence and any unsafe or ambiguous feedback. Return unresolved rows for revision.
4. Review the replay differences against the worksheet. Record corrections and repeat all paths before signing the exact version. Keep one current decision per case ID. Replace it on withdrawal and exclude withdrawn content from subsequent selections.

| Path and step | Elapsed time | Input | Expected state | Visible response | Terminal reason | Criterion and event reference | Actual difference |
|---|---|---|---|---|---|---|---|

## Evidence per decision

| Action and timing | Starting observation and unit | Disclosure rule | Expected change | Accepted alternatives | Criterion and event evidence | Source edition and section | Reviewer decision |
|---|---|---|---|---|---|---|---|

## Expected paths

For each path, record ordered inputs and times, expected observations after each step, visible disclosures, terminal reason and rubric evidence. Compare against replay and record deviations before approval.

| Path | Inputs | Expected trace | Actual trace | Decision |
|---|---|---|---|---|
| Baseline | OPEN | OPEN | Pending | OPEN |
| Adverse | OPEN | OPEN | Pending | OPEN |
| Alternative | OPEN | OPEN | Pending | OPEN |

## Offline checks

[Schema 1](../src/scenarios/review.ts) accepts an ID, semantic version and seven nonempty tables. Each row has a unique ID within its table. Sources specify edition and section. Actions and observations reference sources. Disclosures and transitions reference actions, observations and sources. Criteria reference actions and sources. Each path summarizes a transition and criterion with source, expectation and terminal reason. Use the [abstract fixture](../tests/ambulance.test.ts) for field names.

### Rehearse with abstract data

1. Run `npm run review:demo` to replay the [radio fixture](../tests/fixtures/radio-traces.json). Inspect `.local-review/radio-report.json` for expected and actual events, terminal reason, score, criterion references and the first difference per path. Check the process exit code. Invalid input can leave a previous report on disk. The report identifies its input by SHA-256.
2. The [companion format](../src/scenarios/traces.ts) uses schema 1 with its own version and matching case ID and version. Supply three named paths. Each step lists a one-based sequence, command, cumulative time, visible scalar or null, and disclosed text. Only ticks carry a positive duration in seconds. Equal timestamps retain sequence order. Each criterion points to an event number or null. These are radio rehearsal conventions. Clinical units, timing and visibility require a separate agreement.
3. Run `npm test` to rehearse approval and withdrawal with an abstract switch. The [manifest](../src/scenarios/review.ts) binds the case and trace hashes to IDs, scope and component versions. Keep a single current decision per ID in a separate trusted register. The proposed private record contains the full manifest plus status and a nonempty reviewRef pointing to the signed worksheet. Older content-only records fail. Version changes or edits to either JSON file require renewed approval, including whitespace changes. Increment component versions on any engine, model or rubric change. The manifest does not hash their source code.
4. Run `npm run build` followed by `npm run review:assets` to check known synthetic markers in public files, static assets and prerendered pages. The ignored local directory holds generated synthetic output only. Store actual drafts, decisions and identities outside the repository. Never put private data into test fixtures.

Compare the report against independently supplied expectations before signing. Selection checks a supplied decision. It cannot authenticate a reviewer, verify clinical accuracy or authorize publication. The radio adapter cannot run a clinical case.

## Handling reviewer corrections privately

1. Keep the original submission and the returned worksheet separately outside Git. Record each requested edit against its source, action, event number, disclosure, unit and affected criterion. Leave unclear values unresolved and ask the reviewer for the expected behavior.
2. Withdraw the old decision for the edited candidate. Version the changed case and corresponding traces together when case identity changes. Increment the engine, model or rubric version when its rules change. Preserve the original bundle for audit.
3. With the appropriate private scenario adapter, replay baseline, adverse and alternative paths for the exact revision. Compare each event, elapsed time, visible information, final reason, score and criterion evidence. Stop on the first mismatch in each path. A matching score alone is insufficient. If the adapter or independent expectations are missing, keep the case blocked.
4. Return the differences for clinical resolution. Recompute the manifest after corrections. Require a fresh signed decision bound to that manifest in the private register before selection. Publication remains a separate owner decision.

The [Signal Ridge regression](../tests/review.test.ts) changes only the expected message at baseline event 4 in memory. The amber criterion still references that event and the score stays unchanged. The old synthetic decision fails both before and after the trace version bump. No clinical material belongs in this fixture.
