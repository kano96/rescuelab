# Roadmap — RescueLab

Baseline: 2026-12-16 | Target submission: 2027-01-15 | PROPOSED calendar (Ecuador local dates).
This is a solo-builder oriented plan; clinical reviewer and pilot participants are dependencies, not presumed confirmed. Plan around holidays and a January 13 internal freeze. Prefer small vertical slices and early deployment.

## Milestones

| Dates | Milestone | Deliverables / exit gate |
|---|---|---|
| Dec 16–18 | M0: Product baseline | Docs approved; eligibility and terms verified; reviewer identified; scope, budget, repo/license decided; Toolkit skill installed and evidence captured before implementation |
| Dec 19–21 | M1: Prototype & technical spike | Responsive simulator layout, design approval; actual Gen 3 CLI/account compatibility proven; first placeholder preview deployed after approval; no clinical content yet |
| Dec 22–24 | M2: App foundation | Next.js/TS scaffold, lint/types/test/build, catalog/briefing shell, public routing, auth/persistence spike, guest demo path; preview smoke-tested |
| Dec 25–30 | M3: Engine vertical slice | Pure deterministic lifecycle, actions, event replay, rubric, synthetic test fixture, reviewer-approved first scenario source/model/rubric traces; integration test |
| Dec 31–Jan 4 | M4: Experience | Patient scene, monitor, responsive actions, timeline, non-blocking conversation fallback, debrief, retry; first reviewed case works end-to-end on public preview |
| Jan 5–8 | M5: AI & polish | Optional approved-cost Bedrock adapter, test failures, provenance; sign-in and saved summaries if baseline stable; second/third reviewed case only if ready |
| Jan 9–11 | M6: Release candidate | Clinical review of all public cases, learner/instructor usability pilot, issue fixes, keyboard/mobile/security/replay tests, actual usage/cost review; production candidate |
| Jan 12–13 | M7: Submission kit | Public production URL verified from incognito, README reproducible, short video, article draft, evidence log, final checklist; feature freeze |
| Jan 14–15 | M8: Submit early | Recheck links, video access, eligibility, tag, proof, billing/quota. Submit by Jan 14 local target; Jan 15 buffer. Save receipt and maintain live demo |
| During judging | M9: Maintain reliability | Monitor URL, limits and cost; preserve submitted commit and article; follow organizer revision rules |

## Prioritized implementation backlog

Dependencies refer to conceptual milestones, not completed tasks.

| ID | Priority | Task | Depends | Done when |
|---|---|---|---|---|
| T01 | P0 | Verify contest rules / eligibility | — | Official requirements and unresolved items recorded |
| T02 | P0 | Approve owner decisions / clinical reviewer | T01 | Owner scope and reviewer plan confirmed |
| T03 | P0 | Install AWS Toolkit + Amplify skill | T01 | Actual installation and use planned, sanitized proof captured |
| T04 | P0 | Git repo, documentation commit, runtime pin | T02–03 | README updated, local build/test succeeds after scaffold |
| T05 | P0 | Amplify Basic preview spike | T04 | Real public HTTPS preview, no unapproved resources |
| T06 | P0 | Landing, catalog, briefing | T04 | Guest can navigate and start synthetic placeholder |
| T07 | P0 | Pure engine, canonical replay and test fixture | T04 | Determinism, limits and lifecycle tests pass |
| T08 | P0 | Reviewed case content and rubric | T02,T07 | Approval recorded for exact version; golden traces pass |
| T09 | P0 | Simulator workspace and vital display | T06–08 | Responsive, usable, nonblocking controls |
| T10 | P0 | Event timeline and deterministic debrief | T07–09 | Results traceable to accepted events |
| T11 | P0 | Patient fact/template fallback | T08–09 | Known/unknown questions safe and clear |
| T12 | P0 | Optional live AI spike/guardrails | T11, budget approval | Server validation, quotas, fallback tests pass; otherwise template-only disclosed |
| T13 | P0 | Auth and dashboard | T05,T06 | Own summaries only; guest still works; defer only by owner decision |
| T14 | P1 | Second/third reviewed case | T08–11 | Same engine, versioned approved traces |
| T15 | P1 | History, teacher view, scenario authoring | T13 | Owner approves only if release baseline safe |
| T16 | P0 | Clinical review, pilot and security QA | T08–13 | Findings logged and blockers resolved |
| T17 | P0 | Production release | T16 | Public URL, incognito journey, cost check |
| T18 | P0 | Evidence and submission materials | T03,T17 | All official checklist items verified |
| T19 | P0 | Submission and judging maintenance | T18 | Receipt, public availability plan |

## Daily working protocol

Open a small Codex task; scope and acceptance criteria; implement after owner approval; run relevant checks; report actual results and suggest commit message. Keep main deployable and work in small branches if desired. Record decisions in relevant docs; future ADR files may be added with approval. Collect screenshots, usage snapshots, notes and demo footage throughout rather than reconstructing evidence.

## Cut lines and risk register

| Risk | Trigger | Mitigation / owner decision |
|---|---|---|
| Clinical review unavailable | No reviewer confirmed by Dec 21 | Escalate; no unreviewed medical case public; scope to qualified-reviewed material or reconsider submission |
| Gen 3 incompatibility | Preview cannot deploy by Dec 24 | Consult official skill/docs; simplify route/backend; do not silently switch product/version |
| Too much scope | First case not end-to-end Jan 4 | Freeze additional cases and teacher features; focus guest vertical slice |
| AI cost or quality | No authorization, unreliable output or limits | Use approved fact templates/debrief; disclose fallback; do not jeopardize eligibility |
| Auth/persistence complexity | Blocks guest or release | Ask owner to defer; local guest still valid practice mode |
| Free tier exhaustion | Quota approaching limit | Minimize builds/SSR/assets/calls; disable optional features, monitor; no paid upgrade without approval |
| Public reliability | End-to-end failures | Roll back, smoke-test incognito, preserve stable branch |
| Impact evidence weak | Pilot recruitment fails | Report actual small sample or absence, no fabricated claims |
| Deadline/holiday | Milestone slipping >1 day | Reprioritize P0, protect Jan 13 freeze and Jan 14 submit |

Post-hackathon: instructor tools, case library, localization, classroom analytics, institutional pricing/validation, and deeper simulations only after evidence and privacy review.
