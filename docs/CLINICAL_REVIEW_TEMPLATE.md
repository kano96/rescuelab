# Clinical review worksheet

Copy this blank form into private storage. Keep completed forms, draft cases and reviewer identities outside the repository. Use fictional content only. Mark unresolved items OPEN.

## Review record

- Case ID, semantic version, schema, engine and rubric versions
- Reviewer qualification, scope, private reference, review date and limitations
- Exact SHA-256 of the reviewed UTF-8 JSON bytes and decision (draft, approved or withdrawn)
- Public attribution consent and decision about browser-visible answers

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

Run `npm test` for structural checks. Keep the trusted approval register separate from case files. Match the current decision, review reference, ID, version, complete scope and exact byte hash. Any edit requires renewed approval. The check cannot verify qualifications, scientific accuracy or clinical outcomes. It has no connection to a public catalog. A clinical model and executable step-by-step comparison remain pending reviewer input.
