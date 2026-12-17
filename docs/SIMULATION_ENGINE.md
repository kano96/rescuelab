# Deterministic simulation engine

Version 0.1 | CONFIRMED boundary; PROPOSED mechanics. No clinical implementation.

## Purpose and safety boundary

Model fictional educational patient trajectories using explicit, qualified-reviewer-approved rules. Repeatable and explainable, not a comprehensive physiological model. Do not use in real patient care. The LLM cannot create vital signs, prescribe treatment, change patient state, approve a scenario or assign points.

## Domain contracts (conceptual)

- Scenario snapshot: immutable model/content/rubric versions and hash, fictional baseline, allowable actions, disclosure conditions, deterministic rules, bounds, terminal conditions, sources.
- Engine state: lifecycle, elapsed simulated time, measured/hidden vital values (HR, respiratory rate, BP, SpO2, temperature as appropriate; units per field), consciousness/observable findings, active modeled effects, available resources, scenario flags and outcome.
- Input events: start, advance time, pause, resume, selected action ID with validated typed parameters, end; interview may reveal approved facts but does not directly alter physiologic state. Record explicit reveal event if required by rubric.
- Accepted events: sequence number, normalized sim time, scenario/version, event type, validated input, result reason and optional derived state summary. No external clock or network inside reducer.
- Outputs: new immutable state, accepted/rejected receipt, eligible findings, terminal reason, deterministic rubric once ended.

Use pure transition functions: initial state from snapshot and seed; transition(state, event, snapshot); replay(snapshot, engine version, seed, events); evaluate(final state, events, rubric). These are design signatures, not code.

## Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> Running: start
    Running --> Paused: pause
    Paused --> Running: resume
    Running --> Completed: reviewed terminal rule or learner end
    Paused --> Completed: learner end
    Running --> Ended: explicit abandon
    Paused --> Ended: explicit abandon
    Completed --> [*]
    Ended --> [*]
```

Completion includes scenario-specific terminal reason (objective reached, time limit, deterioration endpoint, learner ended). Abandoned sessions are not graded as completed. Retry creates new attempt. UI time advances using an injected monotonic clock; pause freezes simulation time. On hidden tab, proposed auto-pause rather than uncontrolled background progression; on refresh offer explicit recovery if stored, else reset with notice. Never fast-forward silently.

## Deterministic update semantics

1. Validate event shape, IDs, scenario compatibility, lifecycle, sequence and timestamp bounds.
2. Normalize time to integer simulated milliseconds. Advance only via deterministic fixed-size steps (proposed 1 s; confirm performance and reviewer model). Apply approved time-dependent effects in stable order before same-time learner actions; events at same timestamp ordered by sequence. Explicitly define fractional remainder handling and bounds.
3. Validate action-specific prerequisites, resources and repeatability. Duplicate submission returns original receipt using idempotency key; invalid action returns reason without state mutation. Rejection logging is audit-only, not accepted event stream.
4. Apply finite reviewed state effects; clamp only to approved model boundaries, emit explicit trace if boundary hit. No implicit automatic recovery or invented values.
5. Recompute observable values and terminal conditions using published rule precedence. Lock state after terminal event.
6. Record accepted event; derive monitor and timeline from canonical state.
7. At end, evaluate rubric from event predicates, not AI-generated comments.

Randomized case variation, if used, must be seed-controlled with versioned algorithm and fixtures. No Math.random, Date.now, locale-dependent ordering or nondeterministic iteration inside replay. Use normalized fixed precision or review-approved rounding. Replay must reproduce state hash on supported runtimes.

## Actions and sources

Action IDs should express educational decisions rather than free-form text. Example categories: assess, interview, monitor, intervention, reassess, request support. The reviewer supplies allowed actions, prerequisites, consequences, dose/parameter constraints where applicable, and source references. Do not publish developer-invented treatment instructions, dosages, clinical thresholds or effectiveness probabilities.

## Rubric and debrief

Versioned criteria with explicit weight, eligible path predicates based on events, evidence sequence references, reason and learning objective. Denominator is applicable criteria; if none, show "not scored"; no arbitrary AI weighting. Sum earned applicable weight / total applicable weight × 100, with documented rounding. Missing criteria and alternative acceptable paths are defined by reviewer. Terminal state never alone determines performance. AI may paraphrase approved feedback only; display original reviewed notes if unavailable. Replay results are practice feedback, not licensure or competence certification.

## Test matrix

| Test | Expected outcome |
|---|---|
| Identical snapshot, seed, events | Identical state/result hash |
| Split time advances with same normalized steps | Equivalent state when no intervening actions |
| Pause/end and invalid lifecycle events | Frozen time, no unauthorized mutation |
| Same-time actions | Stable sequence precedence |
| Invalid/duplicate action | Rejection/no mutation or original idempotent receipt |
| Bounds and invalid numerical inputs | Safe rejection; no NaN/infinite or unexplained extrapolation |
| Long duration / event cap | Explicit terminal/limit handling |
| Approved baseline and alternative traces | Match reviewer-signed expected outcomes and scoring |
| Old version attempt | Replay compatible engine or report unverified; no silent migration |
| AI failure or malicious response | No engine or score mutation |
| Guest/server shared fixture | Equal canonical result |

Set target unit coverage for critical engine paths (proposed 90% branch coverage; measured only after implementation). Property testing of ordering, bounds, replay, invariants; reviewer manually walks golden traces. Test accessibility and action timing separately.

## Clinical approval gate

For each scenario version: record objectives, public guideline/text references, source sections, reviewer qualifications and consent, baseline/action/branch/terminal/rubric traces, limitations, reviewer signature/approval timestamp and content hash. Review both expected and adverse branches, unknown values and alternative appropriate actions. No publication if any review item missing; revision requires reapproval. Use synthetic cases only. If no reviewer is available, demo can show an explicitly non-clinical abstract engine proof, but must not publish unreviewed clinical scenarios; owner decides whether submission remains viable.
