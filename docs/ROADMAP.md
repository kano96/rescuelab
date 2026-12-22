# Roadmap — RescueLab

Updated 2026-12-21 | Submission deadline 2027-01-15 | Planning dates in mainland Ecuador. The approved guest-first sequence replaces the initial prototype-first schedule. Dates are targets. See [M0 decisions](M0.md).
This is a solo-builder oriented plan; clinical reviewer and pilot participants are dependencies, not presumed confirmed. Plan around holidays and a January 13 internal freeze. Prefer small vertical slices and early deployment.

## Milestones

| Dates | Milestone | Deliverables / exit gate |
|---|---|---|
| Dec 16–18 | M0 — Baseline | [Local M1 approved](M0.md). Reviewer recruitment and personal competition checks remain open. |
| Dec 19–24 | M1 — Guest simulation | Complete the local non-clinical journey below. Track preview separately and deploy only with authorization. |
| Dec 25–30 | M2 — Clinical integration | Obtain reviewer approval of the exact first case, references, model, rubric and baseline, adverse and alternative traces. |
| Dec 31–Jan 4 | M3 — Experience | Polish the patient scene, interview, monitor and debrief. Verify one approved case end to end on an authorized preview. |
| Jan 5–8 | M4 — Student features | Sign-in and private summaries. Consider live AI only after safety and cost approval. |
| Jan 9–11 | M5 — Release candidate | Clinical, usability, accessibility, security, replay, quota and recovery checks. |
| Jan 12–13 | M6 — Submission kit | Verify production URL, README, video, article and proof. Freeze Jan 13. |
| Jan 14–15 | M7 — Submission | Submit by Jan 14 local time. Keep Jan 15 as buffer and save receipt. |
| Jan 16–Feb 12 PT | During judging | Monitor public availability and costs. Preserve submitted commit and follow organizer revision rules. |

## M1 acceptance criteria

**Dec 18 review.** [M1 source](https://github.com/kano96/rescuelab/commit/bdf58cfa3dad5d511c660da88bef3730b7f1ae7b) passed the local functional checks. Recommend accepting the synthetic workflow. The remaining performance check needs a representative mid-range device and network. Record cached time to an interactive scene and action latency against the [PRD](PRD.md) targets. Local browser timings are in the [evidence log](evidence/LOG.md). Cloud preview is a separate, deferred decision.

1. After approval, apply the installed Amplify skill to setup, record its actual contribution, pin compatible versions and establish a reproducible local build.
2. Use one internal, abstract fixture with no clinical values, protocols or health claims. A guest reaches the catalog in one action, opens a briefing, sees the educational notice and starts without login.
3. Drive the scene, labeled monitor and timeline from the pure engine. Test pause, resume, hidden tab, rejected and duplicate actions, accepted receipts and terminal lock. Provide a clearly labeled scripted interview with an unknown response. The guest can finish without a backend or AI.
4. End, inspect deterministic criteria and event references, then retry from clean state. Replay the same versions, seed and events and compare canonical results. Test recovery after refresh and explicit notice when recovery is unavailable.
5. Record lint, type, unit, integration, build and browser results. Exercise keyboard, focus, reduced motion, 360 px mobile and desktop. Measure the [PRD targets](PRD.md) and document limitations. A working synthetic flow provides engineering evidence only.
6. Report preview status separately. T05 requires owner authorization, approved public content, a deployment identity, budget recheck and rollback plan. Local tests cannot establish that a public deployment works.

## M2A preparation while recruiting a reviewer (approved locally)

The landing page at `/` introduces RescueLab. The internal orientation at `/ambulance` uses a fictional patient, five unavailable channels and a practice timer. The [blank worksheet](CLINICAL_REVIEW_TEMPLATE.md) and structural checks support private preparation. Clinical integration, trace execution against a clinical model and publication remain blocked. The owner accepts browser-visible rules and answers for educational practice.

The [curriculum](PRD.md#5-candidate-curriculum) stays focused on prehospital medicine. Use Signal Ridge as a regression fixture. Once a reviewed patient case exists, make it the featured experience and keep the radio exercise out of the clinical catalog. A communications curriculum would require a separate scope decision.

| Order | Local work | Acceptance check |
|---|---|---|
| 1 | Separate the shared lifecycle, clock, accepted events and replay from radio actions, signal changes and scoring in [engine.ts](../src/engine/engine.ts). Move scenario-specific presentation out of the shared workspace. | Replay saved M1 traces using their original versions and reproduce state, score and event references. Loading an unsupported version fails visibly. |
| 2 | Define a versioned case format for observations, units, disclosure rules, allowed actions, transitions, source IDs, criteria, review scope and content hash. | Reject incompatible versions and missing references. Exclude drafts, withdrawn cases and mismatched approvals from public output. Test with synthetic data only. |
| 3 | Prototype an internal English ambulance scene with a fictional patient. Let a guest open an interview, inspect the monitor and record an observation. Use neutral prompts and “Not measured” for unavailable values. | Show a chronological record of interactions and an unscored debrief. No invented physiology, clinical recommendations, treatment effects or claims of competence. Keep drafts outside the public repository. |
| 4 | Prepare a private review worksheet and test harness. Confirm whether inspectable browser-side answers are acceptable for practice. | Reviewer can annotate each decision, expected state, disclosure, source and scoring rule. Unknowns stay explicit. |

### M2A technical closure — local only

The [guest journey at 01e3c36](https://github.com/kano96/rescuelab/commit/01e3c36105cf3af7f6771c40b00c794997f0ae51) and subsequent local checks satisfy the technical preparation criteria. See the [evidence log](evidence/LOG.md).

1. **CONFIRMED** on 2026-12-18. The owner accepts browser-visible answers and rules for educational practice. This does not authorize publication, formal assessment or disclosure of private review material.
2. [Offline selection](../src/scenarios/review.ts) requires a separate trusted register with one current decision per case ID. Synthetic tests demonstrate exclusions and withdrawal. Recheck this boundary before any future catalog build.
3. [Radio rehearsal](../tests/review.test.ts) covers baseline, adverse and alternative paths, including the first differing step. A future clinical model needs independent reviewer expectations.
4. [Accessibility checks](../tests/accessibility.spec.ts) cover keyboard focus, narrow layouts, CSS zoom and sampled contrast in both themes. The [review worksheet](CLINICAL_REVIEW_TEMPLATE.md) is ready for private use.

### M2B local preparation (completed with abstract fixtures)

The owner authorized these four technical checks. See the [rehearsal instructions](CLINICAL_REVIEW_TEMPLATE.md#rehearse-with-abstract-data) and [local results](evidence/LOG.md). Keep private review material outside the repository and browser. No cloud services are needed.

| Order | Local task | Acceptance check |
|---|---|---|
| 1 | Define a versioned, machine-readable sequence of actions and expected events alongside schema 1. Include the time unit, event order, visible information, terminal reason and criterion references. | Rehearse with a switch or radio. Reject ambiguous units, invalid order and unknown references. Preserve existing replays. The current clock counts seconds. The [engine proposal](SIMULATION_ENGINE.md) discusses milliseconds. Do not silently convert or choose clinical timing. |
| 2 | Reuse the first-difference check with fixture data separate from the engine. Produce a local comparison report for the reviewer. | Run baseline, adverse and alternative paths. Identify the first unexpected step, missing disclosure or wrong evidence reference. Expected results must be supplied independently of the implementation. |
| 3 | Separate equipment status from the availability of approved observations in the display contract. | Test disconnected, testing, lost signal and completed states. With no authorized observation, every state keeps the reading unavailable. A completed equipment test never supplies a patient value. |
| 4 | Rehearse a private review handoff with the [blank worksheet](CLINICAL_REVIEW_TEMPLATE.md). Bind the content hash to engine, model, rubric and trace versions in a proposed review record. | With abstract inputs, show that changing any reviewed component invalidates the prior decision. Check that drafts, reviewer identities and private records stay outside browser assets. |

The owner subsequently authorized an interview draft for local development only. [5c7bf64](https://github.com/kano96/rescuelab/commit/5c7bf64e43b5be564c6f4ca7f7e071f353466af3) contains the technical integration. The private interview stays outside Git and production. Patient behavior, grading and publication remain pending review.

### M2B — Clinical integration (T08)

Begin clinical work after reviewer confirmation and agreement on the first case. Respiratory distress/asthma remains a candidate. For each path, obtain the starting observations, permitted actions, timing, expected changes, terminal reason, accepted alternatives and scoring evidence. Link every clinical claim to an edition and section. Run the baseline, adverse and alternative traces and compare with reviewer expectations. Record approval of the exact version and content hash privately, including review date, limitations and consent for any public attribution. Changes to clinical logic require renewed approval.

**Schedule decision.** If no reviewer is confirmed by Dec 21, flag the Dec 25–30 target as at risk. Continue only authorized, non-clinical preparation. M2 stays open until T08 passes. Do not substitute the radio exercise or an empty patient interface for a reviewed case.

### M2B exit and M3 preparation

**Status on Dec 18.** Technical preparation is complete. T08 remains open. The private interview is a question workshop. It cannot serve as an approved scenario or supply monitor readings. Keep credentials, reviewer records and draft content outside Git.

| M2B exit requirement | Evidence needed |
|---|---|
| Confirm reviewer and agree on one case | Private record of qualifications, availability, scope, learner level, jurisdiction and selected case. Use the [worksheet](CLINICAL_REVIEW_TEMPLATE.md). |
| Specify the case and rubric | Reviewer-supplied sources by edition and section, patient responses, observations and units, disclosure rules, permitted actions, timing, transitions, outcomes, accepted alternatives and event-based criteria. |
| Implement and verify the case locally | Connect the reviewed model to the engine, interview, monitor and debrief. Compare baseline, adverse and alternative runs with independent reviewer expectations. Resolve every discrepancy and validate replay. |
| Record approval | Sign off the exact case and trace hashes and component versions privately. Recheck eligibility after any revision. Record a redacted result in the evidence log. |

**M3A — Local experience while recruiting.** The owner authorized work on the non-clinical orientation and unscored review. See the [evidence log](evidence/LOG.md) for completed checks. Keep the clinical case count at zero until sign-off.

1. T09–T11. Rehearse the complete guest path with keyboard, mobile, reduced motion and both themes. Test unavailable inputs, interrupted sessions and retry. Make source notes, learner actions and equipment status visually distinct.
2. T10. Improve debrief navigation so a learner can locate an action by time and inspect its event reference. Use neutral labels and avoid clinical scoring.
3. Verify [PRD performance targets](PRD.md) for cached entry and action feedback. Record device, network and timings. Keep local measurements separate from representative device results.
4. Use the [anonymous usability script](M3A_USABILITY.md) with consenting adults and synthetic content only after authorization. Document points of confusion and task completion only after actual sessions. No recruitment or external sharing is implied.

### M3A verification plan

[794c38c](https://github.com/kano96/rescuelab/commit/794c38c9db69f0beec825442f9bf1745b79cc791) delivers local practice and interactive review. The owner authorized local verification with the synthetic orientation. See the [verification results](evidence/LOG.md#m3a-local-verification) for the scope and limitations of automated checks.

1. **Keyboard and visual review.** Start at the landing page. Use only keyboard navigation to ask a question, operate a sensor, add a note, pause, recover, filter the timeline, move the slider and retry. Check focus after each transition and verify event announcements with a screen reader. Inspect both themes, zoom, long entries and narrow screens for clipped or obscured controls.
2. **Recovery and review.** Exercise immediate exit, timeout, repeated events within one second, unavailable filters, long logs, damaged storage and storage denial in the ambulance. Verify that filters retain original event references and that revisiting earlier events never exposes later notes. Use abstract fixtures for any draft-specific checks.
3. **Performance.** Measure cached guest entry through an enabled scene on a representative mid-range device and network against the 3-second target. Measure input to visible feedback against 200 ms. Record the environment, sample count and variability. Report emulation separately if real hardware is unavailable.
4. **Pilot preparation.** Rehearse the [script](M3A_USABILITY.md) internally. After separate authorization and consent, use only the synthetic orientation with adults. Track pilot outcomes under T16. The proposed participant count is a recruitment target, not a clinical approval requirement.

**M3 completion.** After T08 passes, connect the eligible case selection to the guest journey and test exclusion of missing, withdrawn and stale approvals. Verify one approved case from briefing through retry on a separately authorized preview (T05). Local checks can proceed without AWS. T05 is deferred and is not a prerequisite for local T08 sign-off.

### M3B local integration

**CONFIRMED scope.** The owner authorized the four local checks following [M3A automated verification](evidence/LOG.md#m3a-local-verification). See the [M3B rehearsal](evidence/LOG.md#m3b-local-rehearsal). Keep the existing orientation available and the clinical catalog empty.

1. **Separate selection from display.** Exercise the existing offline selector with abstract bundles and test-only decisions. Define the minimum guest catalog fields. Keep the private register, reviewer references and rejected content out of browser assets. Never treat a test decision as clinical approval.
2. **Test access across the guest journey.** With no eligible entries, offer the orientation. Verify that a direct link, stale selection or restored attempt cannot open a missing, withdrawn or changed case. Exercise a matching synthetic fixture in an isolated test build only.
3. **Verify continuity through retry.** Carry the same case ID and version from briefing through interview, equipment, pause, recovery and debrief. Check event references against replay and confirm retry clears previous actions. Keep the demo monitor unmeasured and the review unscored.
4. **Check the ordinary build.** Run unit and browser regressions, inspect generated files for private and test-only markers and record results. Keep real-device and screen reader checks open until performed. The participant pilot requires separate permission.

After T08, connect one reviewed case to the real guest flow and repeat the checks against its signed versions and traces. T05 still requires separate authorization. Neither local fixtures nor a successful build close M3.

### M3B exit after local rehearsal

The four local checks passed in [b341a51](evidence/LOG.md#m3b-local-rehearsal). The following work remains before full M3 acceptance.

1. **Local withdrawal rehearsal passed.** See the [two-build checks](evidence/LOG.md#m4a-local-rehearsal-and-m3b-withdrawal). Before release, verify cache behavior on the actual host and agree on how to handle a withdrawal during an active run. Finish separate M3A screen reader and representative device checks.
2. **With the reviewer (T08).** Complete the [M2B exit requirements](#m2b-exit-and-m3-preparation). Bind the actual reviewed model, disclosures, observations and rubric to the guest flow. Compare baseline, adverse and alternative outcomes, event references and replay with independent expectations. Record approval for the exact versions and hashes before inclusion.
3. **After separate preview authorization (T05).** Verify guest entry through retry on one approved case, including recovery and exclusion of withdrawn versions. Record the tested build and results. Pilot participation remains separate under T16.

### M4A local student experience

**CONFIRMED local scope** under [FR-10](PRD.md). The owner authorized the four synthetic checks. See [rehearsal results](evidence/LOG.md#m4a-local-rehearsal-and-m3b-withdrawal). Preserve the guest journey and its current session recovery. Keep test identities and summaries in memory, isolated from the ordinary build.

1. **Minimal summary.** Project a completed synthetic attempt into an attempt ID, scenario ID and version, engine version, UTC completion time, simulated duration in milliseconds and terminal reason. Keep unscored attempts unscored. Exclude draft content, free text, patient details and event logs. Test time conversion, duplicate completion and retry as a distinct attempt.
2. **Session rehearsal.** Simulate two students, guest mode, expiry and sign-out through a test adapter. Collect no credentials. Derive ownership from the simulated session. Never import a guest attempt automatically. Clear private views on sign-out, expiry or account change.
3. **Private dashboard prototype.** Show only the current student's synthetic summaries, with empty, loading and error states. Offer a fresh practice only for an available version. Check keyboard navigation, narrow layouts and both themes. Guest practice must remain usable if the adapter fails.
4. **Isolation tests.** Deny guest reads, foreign IDs and stale sessions at the adapter boundary. Test back navigation, late responses after account changes and reload without persistence. Run browser and asset checks on the ordinary build. Repeat authorization tests against the actual backend before release.

**T13 remains P0.** See the later [student account decisions](DATA_MODEL.md#student-accounts) for provider, retention and deletion. Require notice, server-enforced ownership and deletion tests before real student data. Deferral needs explicit owner approval. Keep T12 live AI off pending T08, T11 and separate safety and cost approval. No cloud provisioning or pilot recruitment is part of M4A.

**M4A exit recommendation.** Accept the [four local checks](evidence/LOG.md#m4a-exit-and-m4b-readiness-review) as complete for the fictional profiles. Keep the ordinary guest journey independent. The 15-minute simulated session is a test setting. The reviewer remains necessary for T08 and clinical results, independently of the student prototype.

### M4B local service

**CONFIRMED local scope** under T13. The owner authorized the four checks below with synthetic sessions and in-memory records only in the isolated build. Preserve ordinary guest recovery and keep the student rehearsal out of the ordinary build. No AWS, external identity provider, durable storage, real accounts or clinical inputs. See the [local evidence](evidence/LOG.md#m4b-local-service-rehearsal).

1. **Session ownership.** Resolve the student from the simulated service session. Reject supplied owner IDs. Exercise two independent clients, guest and foreign reads, sign-out, expiration during practice and a delayed completion after a profile change. Confirm no previous student's summary appears.
2. **Verified completion.** Validate a bounded submission against an available scenario and engine version. Replay accepted commands at the service boundary and derive the minimal unscored summary there. Reject incomplete, incompatible, altered or withdrawn submissions. Keep raw commands transient. Recheck the [architecture](ARCHITECTURE.md) before real persistence.
3. **Safe retries.** Assign a stable attempt ID per run. Resubmitting a serialized copy with the same owner, ID and content must return one result, even after a lost response. Reject conflicting reuse. A deliberate retry gets a fresh ID even if every action matches.
4. **Privacy and recovery.** Rehearse a plain-language notice and deletion of a fictional student's own summary. Check that another student's data survives, deleted rows stay absent after a delayed response and guest practice works during a service failure. Test expiration with an injected clock and a test-only interval. Repeat ordinary and isolated build checks.

**Exit evidence.** Record unit, service and browser results, including rejected requests and both build scans. Before real persistence, the owner must decide provider, notice, retention and deletion scope under the [data model](DATA_MODEL.md#lifecycle-and-retention-proposals). T05, real server authorization and storage policy checks remain separate. No clinical validation or T13 release approval follows from local tests.

**M4B exit recommendation.** Accept the [four local objectives](evidence/LOG.md#m4b-exit-and-m5-readiness) for the synthetic service. T13 remains open for actual identity and storage enforcement or explicit owner deferral. Keep T12 disabled pending separate approval.

### M5A local release checks

**CONFIRMED local scope** as preparation for T16. The owner authorized the four checks below with synthetic data and loopback builds. See the [M5A verification record](evidence/LOG.md#m5a-local-verification). No real accounts, cloud services, clinical assertions or outreach.

1. **Capacity and recovery.** Test the existing 100-workspace and 100-attempt boundaries with an injected clock. Check the last allowed request, rejection of the next with HTTP 429, recovery after cleanup and continued guest access. Reproduce repeated start and discard. If abandoned IDs consume capacity, release them safely and reject late completions. Track request rate limits separately from record counts.
2. **Session and replay integrity.** Check allowed origin, request format, no-store responses, expired sessions and delayed responses after profile changes. Exercise simultaneous duplicate submissions and deletion followed by a delayed retry. Require one canonical result and no restored deleted row. Verify a service restart leaves no student records and guest recovery still works.
3. **Guest experience.** Repeat the full guest path including failure and retry with keyboard, both themes, reduced motion, zoom and narrow layouts. Run a second browser where available. Record warm entry and feedback against 3 s and 200 ms. Keep screen reader speech and representative device measurements pending until actually observed.
4. **Repeatable release evidence.** Run lint, type checking, unit tests, both builds, browser suites and marker scans. Confirm the ordinary build excludes the student routes, private workshop and test entries. Record commit, environment, limitations and unresolved items. Rehearse a local rollback and repeat a guest smoke test. Record dependency scan status separately if current advisory data is unavailable offline.

**Full M5 gate.** T16 still requires T08 and the reviewed T09–T11 journey, T13 unless explicitly deferred, and actual pilot evidence after authorization and consent. Preview access, provider limits, usage and hosted recovery require separate permission. Check live AI only if enabled. The owner reports that a reviewer is evaluating the proposal. Keep all unreviewed clinical content private until sign-off on the exact version.

**M5A exit recommendation.** Accept the four automated local objectives in [71910b4](evidence/LOG.md#m5a-exit-and-m5b-readiness). Carry the outstanding manual and environment checks into the M5 release decision.

### M5B local validation

**CONFIRMED** by the owner for local work under T16. See the [release checklist](M5B_CHECKLIST.md) for results and outstanding checks. Use synthetic fixtures only. Keep the guest journey independent of the student rehearsal and clinical review.

1. **Reproduce the candidate.** Export tracked files from 71910b4 to a clean temporary directory. Check the lockfile and runtime. Run the documented checks with an offline dependency cache if available. Record missing packages as a blocker to clean reproduction. Confirm that both student routes and private case data remain absent from the ordinary build. Preserve the tested revision and results separately from the working tree.
2. **Validate accessibility and usability.** Follow the [existing protocol](M3A_USABILITY.md) with a configured screen reader and a representative phone when available. Record speech, focus, device, browser and five warm entry and feedback samples. Test another browser engine if installed. Keep emulation and automation separate from observed device results. Prepare an anonymous pilot sheet without contacting participants.
3. **Prepare the clinical handoff.** Rehearse a comparison report on abstract fixtures. For each of the three paths, link each expected step to actual disclosure, time, action, terminal reason and rubric evidence. Show the first mismatch and block acceptance if a version changes or expectations are missing. Leave all actual clinical expectations and decisions to the reviewer in private storage.
4. **Consolidate release evidence.** Produce a local checklist with pass, fail and unverified results by revision. Include a dependency inventory, advisory data date if available, known limitations, unresolved defects and a retest path. Separate record capacity from request rate limits and cloud quotas. Keep unverified gates visible even when automated checks pass.

**Schedule risk.** The Dec 24 preview checkpoint remains at risk while T05 is deferred. Local builds cannot confirm hosted compatibility. Reassess on Jan 4 if the first reviewed journey is incomplete. Keep the Jan 13 freeze in view and prioritize one reviewed case. No deployment, additional cases, live AI, participant outreach or decision to defer T13 is authorized by this proposal.

## Prioritized implementation backlog

Dependencies refer to conceptual milestones, not completed tasks.

| ID | Priority | Task | Depends | Done when |
|---|---|---|---|---|
| T01 | P0 | Verify contest rules / eligibility | — | Official requirements and unresolved items recorded |
| T02 | P0 | Approve owner decisions / clinical reviewer | T01 | Owner scope and reviewer plan confirmed |
| T03 | P0 | Toolkit and Amplify skill | — | Installation, setup decisions and M1 build commit linked in the evidence log. |
| T04 | P0 | Local scaffold and runtime pin | T02–03, local approval | Repository exists. Pin versions and lockfile, record skill use and pass local checks. |
| T05 | P0 | Amplify Basic preview spike | T04 | Real public HTTPS preview, no unapproved resources |
| T06 | P0 | Landing, catalog, briefing | T04 | Guest can navigate and start synthetic placeholder |
| T07 | P0 | Pure engine, canonical replay and test fixture | T04 | Determinism, limits and lifecycle tests pass |
| T08 | P0 | Reviewed case content and rubric | T02,T07 | Approval recorded for exact version; golden traces pass |
| T09 | P0 | Simulator workspace and display | T06–07 | Responsive controls work with abstract fixture. Require T08 for the clinical case. |
| T10 | P0 | Timeline, debrief and retry | T07,T09 | Results cite accepted events. Clinical feedback requires T08. |
| T11 | P0 | Scripted interview | T07,T09 | Known and unknown inputs handled. Clinical facts require T08. |
| T12 | P1 | Optional live AI | T08,T11, separate approval | Validate quotas, safety and fallback. Ship scripted mode if disabled. |
| T13 | P0 | Auth and dashboard | T05,T06, approved retention | Owner-only summaries. Deferral requires owner decision. |
| T14 | P1 | Second/third reviewed case | T08–11 | Same engine, versioned approved traces |
| T15 | P1 | History, teacher view, scenario authoring | T13 | Owner approves only if release baseline safe |
| T16 | P0 | Clinical review, pilot and security QA | T08–11,T13 unless explicitly deferred | Resolve blockers, test T12 if enabled and report actual pilot participation. |
| T17 | P0 | Production release | T16 | Public URL, incognito journey, cost check |
| T18 | P0 | Evidence and submission materials | T03,T17 | All official checklist items verified |
| T19 | P0 | Submission and judging maintenance | T18 | Receipt, public availability plan |

### M6A local submission preparation

**CONFIRMED** for local work while clinical review continues. See the [evidence matrix](M6A_EVIDENCE.md) and [rehearsal](evidence/LOG.md#m6a-local-rehearsal). Keep drafts local and use only synthetic examples.

1. Rehearse the README on a clean export of b6cd99e following the [M5B checks](M5B_CHECKLIST.md#remaining-local-checks). Record exact commands, outcomes and setup corrections.
2. Map each submission requirement to a dated artifact, revision and status. Review license and attribution records and link sanitized Amplify skill evidence. Flag missing proof.
3. Draft the English demo script and shot list. Time a local guest rehearsal through the briefing, simulation, debrief and retry. Reserve the approved clinical footage and public URL for later.
4. Draft the English Builder Center article for #social-good. Explain the audience, architecture, deterministic replay and limitations. Leave clinical decisions, pilot counts, actual costs and unverified links explicitly pending.

These drafts cannot close T18. T17 requires T16 and separate deployment approval. Verify the final public journey, evidence and links before publication or submission.

**Exit recommendation.** Close the four local preparation objectives based on the [review of abfb8c0](evidence/LOG.md#m6a-exit-and-m6b-readiness). Keep T16–T19 open. The scripted timings do not establish the length of a narrated recording.

### M6B local submission rehearsal

**CONFIRMED** for local rehearsal only. See the [editorial handoff](M6B_HANDOFF.md). Use the ordinary synthetic guest build and local files only.

1. **Recheck the submission package.** Add a repeatable offline check for missing local files, broken anchors, disclosure text, article length and unfinished fields. Report missing public links separately. A local pass cannot verify external access.
2. **Document distribution rights.** Trace the ambulance and valley artwork to source records, inventory bundled notices and flag unsupported permissions. Exclude uncleared media from any proposed public cut until the owner supplies evidence or approves replacements.
3. **Rehearse a captioned demo.** Prepare a private synthetic screen recording and English captions with a timed narration guide. Verify text readability, disclosure and duration. Keep human narration, clinical footage and public playback pending until verified.
4. **Prepare the final article and handoff.** Tie each technical claim to a revision and test. Separate editorial notes from the article body. Prepare a blank record for the approved scenario, pilot denominator, hosted usage, gross charges, credits, net cost and three verified links. Leave unknowns open.

Carry forward the physical phone, screen reader and dated dependency advisory checks. Keep the pilot subject to permission and consent. The owner must decide T13 scope and authorize cloud work and publication separately.

**M6B exit recommendation.** Accept the rights inventory, private captioned rehearsal and editorial handoff as local deliverables. Keep the offline checker open until it identifies common placeholders in all required fields. See the [exit review](evidence/LOG.md#m6b-exit-review). Completing the checker does not require filling the nine release fields.

### Local consolidation during clinical review

**CONFIRMED** for local work. [M6B consolidation results](evidence/LOG.md#m6b-local-consolidation) close the automated rehearsal scope. The production and manual gates below remain open.

1. **Close the M6B checker gap.** Treat blank values, OPEN, TBD and TODO as pending regardless of case or surrounding whitespace. Exercise each field with in-memory fixtures. Require nine pending fields on the current draft, a nonzero strict exit and a passing strict check on a complete synthetic fixture. Never write mock approvals or costs to the real handoff.
2. **Prepare the reviewer feedback workflow.** Use Signal Ridge to rehearse a change to one expected event. Trace the affected criteria, verify the prior approval cannot carry over and document how to rerun all three paths privately when feedback arrives.
3. **Complete available accessibility checks.** Use the [existing protocol](M3A_USABILITY.md) on a physical phone and configured screen reader when available. Record five warm samples, focus, announcements and defects separately from automation. Keep participant recruitment outside this task.
4. **Resolve distribution evidence.** Locate owner-provided source records for the valley and ambulance, review bundled notices and identify any replacement decisions. Keep the rehearsal private. Record the advisory database date if an offline snapshot becomes available.

Clinical approval, consented pilot results, T13 scope, hosted security, costs, publication and submission remain separate decisions. Prioritize one reviewed guest journey before adding cases.

### M7A and M7B preview preparation

**CONFIRMED** for read-only account checks and local preparation only. The [preview runbook](M7B_PREVIEW.md) separates the local package, proposed permissions, cost limits and recovery. [M7B evidence](evidence/LOG.md#m7b-local-preview-preparation) covers the adapter rehearsal. T05 remains open until a separately authorized hosted test. No IAM or cloud changes are approved.

### M7C offline preview checks

**CONFIRMED** for offline checks only after [M7B local closure](evidence/LOG.md#m7b-local-closure). See the [local results](evidence/LOG.md#m7c-offline-results) and [rehearsal instructions](M7B_PREVIEW.md#m7c-offline-rehearsal). Keep T05 on hold.

1. Draft separate IAM policy templates for inspection, bootstrap, source transfer and preview deployment. Use placeholders and Ohio only. Isolate wildcard upload actions for explicit acceptance. Omit role passing until a specific role and service are justified.
2. Test the templates offline with allowed preview cases and rejected production, other app, other region, foreign role and billing changes. Document what requires later verification against effective AWS permissions. Model the upload exception separately because it cannot enforce an app ARN.
3. Prepare a USD 0 out-of-pocket checklist. Block on stale or missing evidence for Free Plan duration, eligible credits, bill, Basic allowances, overages, compute, logs and automatic resources. Treat credits as funding only. Require a fresh review before any cloud action.
4. Compare the clean export against a revision-bound inventory including configuration and exclusions. Reject unexpected files, symlinks and private inputs. Rehearse first-release containment without a previous deployment and document visibility, stop criteria and the hosted guest checks for T05.

Require separate owner decisions for permission changes and for a hosted preview. A successful offline review authorizes neither. Keep clinical drafts outside the preview.

### M7D preview readiness review

**CONFIRMED** for local rehearsal and read-only AWS checks after [M7C local closure](evidence/LOG.md#m7c-local-closure). [Readiness report](M7D_READINESS.md) recommends holding deployment. The Dec 24 T05 checkpoint remains at risk.

1. Repeat offline packaging from the reviewed revision using cached dependencies only. Record the source and adapter versions, compare route and asset checks, and repeat guest retry and private route denial on loopback. If the adapter is unavailable, record the gap. Exercise an actual filesystem link in an allowed disposable environment when available.
2. Map each planned API operation to its draft grant and document omissions, including containment. Keep wildcard transfer and role passing withheld. With separate approval for AWS checks, reconfirm the project identity, MFA, Ohio region, existing access and app ownership. Track Access Analyzer and effective permissions separately. Stop if checks require additional access or uncertain cost.
3. Prepare a private evidence sheet for the [financial checks](M7B_PREVIEW.md#financial-stop-conditions). Record source, time and assumptions. Refresh actual plan, credits, allowances, logs, automatic resources and exposure only with approved read access. Require supported USD 0 personal exposure immediately before any approved action. Unknowns block progress.
4. Separate the preflight decision from the hosted T05 results. Document who can restrict access, how to confirm containment without a rollback target, asset rights and synthetic-only visibility. Leave real HTTPS, guest retry, private route denial and observed usage pending until tested. Obtain separate owner decisions for IAM changes and deployment.

Exit with a redacted readiness report listing verified checks, unknowns and stop conditions. A report can recommend holding the preview. It cannot authorize a release.

### M7E first preview safeguards

**CONFIRMED** for local safeguards following [M7D review closure](evidence/LOG.md#m7d-review-closure). The [offline decision record](M7E_SAFEGUARDS.md) and [test evidence](evidence/LOG.md#m7e-offline-safeguards) keep deployment on hold.

1. **IAM review.** Compare the planned preview operations with the draft grants. Add negative test cases for unrelated environments and access changes. Document the wildcard transfer exception and any role dependencies. Keep Access Analyzer validation and effective permission checks separate and pending.
2. **Financial exposure.** Model a bounded trial with explicit duration, build retries, traffic, compute and log retention assumptions. Map each of the eight [open declarations](M7D_READINESS.md#3-financial-review) to evidence and an expiry rule. Treat unknown costs as blockers. Keep balances private and distinguish estimates from observed usage.
3. **First-release containment.** Rehearse a failure before any prior deployment exists. Identify the responsible operator, required permissions and every URL to restrict. Specify anonymous denial checks and escalation if access cannot be restricted. Do not assume stopping builds removes access.
4. **Publication scope.** Reconcile [asset provenance](M6B_HANDOFF.md) with the export inventory. Record missing distribution and video rights separately. Prepare a synthetic-only visibility decision and verify private exclusions. Keep clinical drafts out of the candidate.

Exit with a decision for each item and a list of evidence that still requires the owner or authorized AWS checks. Keep IAM changes and deployment subject to separate approvals. Reserve live HTTPS, guest retry, catalog, route denial and usage evidence for T05. The Dec 24 checkpoint remains at risk.

### First synthetic production deployment

**CONFIRMED** on 2026-12-22. The owner explicitly approved the console production destination for the synthetic ZIP. [Hosted checks](evidence/LOG.md#first-synthetic-production-deployment) satisfy the public HTTPS objective of T05 through production. The preview environment was not deployed. Prior hold decisions describe earlier reviews. No continuous deployment, future release, plan change or clinical publication is authorized by this one-time decision. Recheck metered usage after reporting catches up. Media provenance, contest evidence and clinical sign-off remain separate.

### Approved release workflow and student account scope

The [release workflow](RELEASES.md) supersedes manual ZIP preparation for future synthetic updates. Main changes run verification. Only an explicit request and owner approval through the protected production environment may deploy. The original synthetic release is tagged v0.1.0.

T13 uses Amplify Gen 3 email and Google sign-in with 90-day results and progress retention and deletion on request. The [account design](DATA_MODEL.md#student-accounts) is approved in scope. Real sign-in, OAuth configuration, persistence and automatic deletion remain pending a separate backend rollout.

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
