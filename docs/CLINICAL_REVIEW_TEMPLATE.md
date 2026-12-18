# Clinical review worksheet

Copy this blank form into private storage. Keep completed forms, draft cases and reviewer identities outside the repository. Use fictional content only. Mark unresolved items OPEN.

## Review record

- Case ID, semantic version, schema, engine and rubric versions
- Reviewer qualification, scope, private reference, review date and limitations
- Exact SHA-256 of the reviewed UTF-8 JSON bytes and decision (draft, approved or withdrawn)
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

Run `npm test` for structural checks. Keep the trusted approval register separate from case files. Match the current decision, review reference, ID, version, complete scope and exact byte hash. Any edit requires renewed approval. The check cannot verify qualifications, scientific accuracy or clinical outcomes. It has no connection to a public catalog. The [radio rehearsal](../tests/review.test.ts) demonstrates comparison against independent expectations. It uses no patient data. A clinical model and its own executable expectations still require reviewer input. A matching record alone cannot authorize publication.
