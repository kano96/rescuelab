# Data model — RescueLab

Version 0.1 | PROPOSED logical model; no database or migrations exist.

The core content is versioned and bundled for guest play, subject to the [guest visibility decision](M0.md). Keep clinical drafts, signatures, private approvals and reviewer contact details outside the public repository and client bundles. If signed-in persistence is approved, use Amplify Gen 3 managed PostgreSQL, with schema/access verified against actual backend tooling. Prefer append-only history and minimal data. IDs are UUIDs or stable slugs as indicated; timestamps UTC; simulated elapsed time integer milliseconds; engine numbers have explicit units and fixed normalization.

## Entities

| Entity | Key fields | Constraints / purpose |
|---|---|---|
| Profile | user_id, display_name (optional), role, created_at | user_id references provider identity; role admin-controlled; no real patient data |
| Scenario | id, slug, category, title | unique slug; public discoverability |
| ScenarioVersion | id, scenario_id, version, status, engine_compatibility, content_hash, content, created_at | unique (scenario_id, version); published versions immutable; only approved published snapshot public |
| ClinicalReview | id, scenario_version_id, reviewer_ref, qualification_note, decision, reference_list, reviewed_at, content_hash, scope | restricted; actual approval required against matching hash; avoid publishing personal reviewer data without consent |
| Attempt | id, user_id nullable only for local guest, scenario_version_id, engine_version, seed, status, started_at, ended_at, duration_ms, verified, result_summary | signed-in uses owner ID from session; terminal status immutable except documented correction |
| AttemptEvent | attempt_id, seq, sim_time_ms, type, action_id/typed payload, result metadata | composite unique (attempt_id, seq); monotonically ordered; append-only accepted events; replay source |
| AttemptResult | attempt_id, rubric_version, score, criterion_results, terminal_reason, computed_at | one canonical result per attempt and rubric version; derived by engine; no AI grade |
| ConversationTurn | attempt_id, turn_id, sim_time_ms, input_category, fact_ids, response_mode, response_text optional | ephemeral by default; avoid storing raw learner text; no actual patient data |
| UsageCounter | scope_key, window_start, count, reserved_tokens, reserved_cost | atomic bounded counters; no learner message content; TTL/expiry |
| Classroom / Membership | class_id, instructor_id, user_id, consent | P1 only; explicit membership, controlled access |

Clinical review and scenario authoring may be versioned documents in Git for MVP; DB tables not mandatory. A reviewed public scenario can be bundled with source links and a pseudonymous reviewer reference as approved. Clinical sources must be stable title, issuer, date/edition, URL and precise section/page when applicable.

## Relationship diagram

```mermaid
erDiagram
    PROFILE ||--o{ ATTEMPT : owns
    SCENARIO ||--|{ SCENARIO_VERSION : versions
    SCENARIO_VERSION ||--o{ CLINICAL_REVIEW : reviewed_by
    SCENARIO_VERSION ||--o{ ATTEMPT : instantiated_as
    ATTEMPT ||--o{ ATTEMPT_EVENT : contains
    ATTEMPT ||--o| ATTEMPT_RESULT : derives
    ATTEMPT ||--o{ CONVERSATION_TURN : may_have
```

Guest attempts are in browser memory/session only in P0, so no anonymous profile row is required. Classroom and usage accounting remain outside the simulation domain.

## Scenario content contract (conceptual)

- metadata: title, description, category, difficulty, estimated duration, learning objectives, language, explicit education-only metadata
- patient: fictional baseline facts, fact disclosure conditions, initial modeled state, unavailable measurements
- actions: allowlisted action IDs, labels, Preconditions, effects, repeatability and approved educational notes
- model: deterministic time/effect rules, bounds, terminal conditions, seed policy
- rubric: criteria IDs, weights, qualifying event predicates, accepted paths, source IDs, feedback templates
- reference list: sources and reviewed scope; asset provenance
- review metadata: approval date, version/hash, approved scope, incompatibility/withdrawal status

No clinical values in this starter. Reviewer defines modeled relationships and scenario-specific clinical content.

## Access matrix

| Resource | Guest | Student | Instructor (P1) | Reviewer/admin |
|---|---|---|---|---|
| Published cases | read | read | read | read |
| Drafts and clinical-review details | no | no | assigned only if authorized | scoped |
| Attempts/events/results | own local | own only | consented class only | limited support, audited |
| Profile | no | own (safe fields) | own | role management narrowly scoped |
| Usage counters | no | no | no | server service only |

Do not rely on client-side filtering; enforce authorization using server identity and database policies where supported. Test cross-user accesses, attempt ID guessing, role escalation and stale sessions.

## Lifecycle and retention proposals

Draft → review pending → approved → published → retired/withdrawn. A change to clinical logic invalidates prior review for the new version. Old attempts retain version pointer and result; withdrawn cases cannot start new attempts. No editing published version in place.

Guest results clear on reset or browser/session expiry. No production secrets or user logs in the repository. Legal and privacy review remains OPEN for institutional commercialization.

## Student accounts

**CONFIRMED 2026-12-22.** Keep guest access. Use [Amplify Gen 3 Auth](https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-config.html) for email codes and Google. Retain personal results and progress for 90 days with user-initiated deletion. This supersedes earlier retention proposals. The existing fictional student rehearsal remains isolated. No real student accounts are enabled.

**PROPOSED implementation.** Give notice before saving. Derive ownership from verified server identity and enforce row-level authorization. Save only versioned scenario and engine identifiers, completion time, duration, deterministic results and necessary progress markers. Never persist patient content, drafts, raw interviews or access tokens in results. Keep guest history local unless the student explicitly opts in to saving an eligible result.

Expire each result 90 days after completion in UTC. Derive progress from unexpired results. Reject expired reads even before cleanup, erase underlying records on schedule and support immediate deletion of one result or all history. Define account deletion separately from clearing history. Verify cross-account isolation, expiry boundaries, sign-out, linked identities and deletion before inviting students.

Activation requires separate backend and cost approval, a Google OAuth web client with the actual Amplify backend callback and a backend-only secret. Never put that secret in Git, browser variables or chat. Verify email delivery and purge scheduling under the selected plan. The synthetic release configuration must stay backend-free until those gates are reviewed.
