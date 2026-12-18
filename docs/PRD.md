# Product Requirements — RescueLab

Version 0.1 | 2026-12-16 | Status: proposed baseline unless labeled otherwise.

## 1. Vision and objective

Make repeatable prehospital emergency practice accessible to learners who may have limited access to simulation laboratories. A learner should experience an unfolding fictional case, understand the consequences of decisions, and leave with actionable educational feedback. RescueLab is an adjunct to supervised education, never a real-care tool.

**Confirmed direction:** RescueLab, web-first, highly visual interactive training, deterministic patient evolution separated from AI, reviewed clinical scenarios, AWS Amplify hackathon by January 15, 2027.

**Proposed audience:** emergency medical services students and instructors, especially smaller or resource-constrained programs in Ecuador and elsewhere. Initial UI: English for judging; Spanish localization is desirable if capacity permits. Clinical reviewer and learner recruitment are OPEN.

## 2. User jobs and hypotheses

| User | Job | Hypothesis to test |
|---|---|---|
| Student | Practice prioritization and reassessment repeatedly | Interactive consequences are more engaging than static case questions |
| Instructor | Observe decision paths and facilitate debrief | A structured event timeline reduces effort to discuss mistakes |
| Judge/visitor | Understand value in under three minutes | A no-login guided demonstration communicates both utility and innovation |

No claims of learning improvement or patient outcomes until measured appropriately.

## 3. Journey

Landing → Try a simulation (guest) or sign in → scenario catalog → briefing and education-only notice → active simulation → end case → timeline, rubric and feedback → retry / browse.

Signed-in students may save attempt history when supported; guests are not required to register. Each simulation has an explicit start, pause/resume, end, and retry. A retry starts fresh with the same scenario version and optionally the same seed.

The simulation workspace shows a patient scene, interview, monitor, scenario time, assessment/actions and chronological event log. Actions reveal findings or change modeled state when valid. The debrief compares learner events with a reviewed rubric, never a free-form AI grade.

## 4. Functional requirements and acceptance

Priority: P0 = judging-critical; P1 = if baseline is stable; P2 = post-hackathon. Priorities are proposed.

| ID | Priority | Requirement | Acceptance |
|---|---|---|---|
| FR-01 | P0 | Landing with mission and clear CTA | Visitor reaches catalog in one action; education-only notice visible |
| FR-02 | P0 | Catalog and briefing | Reviewed cases selectable; scenario goals/context and available resources displayed; no spoiler answers |
| FR-03 | P0 | Guest simulation | Fresh browser can complete a case without credentials; guest limits explained |
| FR-04 | P0 | Engine and state machine | Same version, seed and ordered events yield same state/result; invalid actions rejected visibly |
| FR-05 | P0 | Monitor and patient scene | Changes track engine state, with accessible units/labels and explicit simulated status |
| FR-06 | P0 | Assessment/intervention workflow | User can select supported action, confirm when necessary, see receipt and response; duplicates handled |
| FR-07 | P0 | Patient conversation | In-character responses only from scenario-approved facts, fallback if AI unavailable; no treatment advice |
| FR-08 | P0 | Debrief | Shows rubric, cited event timeline, missed steps and source links; no fabricated grading |
| FR-09 | P0 | Retry / recovery | Restart resets state; pause freezes simulation time; errors do not lose completed actions |
| FR-10 | P0 | Student sign-in and dashboard after M1 | Create/sign in/out and access own minimal attempt summaries. Guest path remains public. Deferral requires owner approval. |
| FR-11 | P1 | Detailed attempt history | Owner-only event history and replay links to immutable versions |
| FR-12 | P1 | Instructor view | Authorized instructor can view consented synthetic/class attempts only; no unrestricted user access |
| FR-13 | P1 | Scenario authoring | Draft validation, review and publish gates; never directly publish generated clinical content |
| FR-14 | P2 | Achievements, multiplayer, 3D, institutional LMS | Explicitly out of judging baseline |

**Cut line:** One polished, reviewed case is minimum viable demo. Target three reviewed cases; aspirational five. Authentication/dashboard is agreed scope but may be deferred only with owner approval if it threatens deployment or validation. All visible cases must be functional.

## 5. Candidate curriculum

RescueLab focuses on prehospital emergency medicine. Signal Ridge is a non-clinical engineering exercise for testing timing, interaction and replay. It does not count toward the reviewed scenario target. A synthetic medical case can use an entirely fictional patient while still requiring review of its clinical facts, decisions and grading.

Candidate topics, not validated clinical models:
1. Asthma exacerbation — assessment and recognition of respiratory distress.
2. Acute coronary syndrome — initial history, recognition and prioritization.
3. Anaphylaxis — identify deterioration and prioritize appropriate actions.
4. Hypoglycemia — altered consciousness assessment.
5. Cardiac arrest — structured recognition and resuscitation decisions.

First scenario proposed: respiratory distress/asthma because visible monitored changes create a clear demo. No actual physiology coefficients, doses, device settings, timings, or management protocols in this document. Clinical reviewer provides references, action catalog, scoring rules and validation traces.

## 6. Non-functional requirements

- Accessibility: keyboard operability, focus visibility, semantic labels, color-independent alerts, reduced motion, readable mobile layout; target WCAG 2.2 AA (verify, do not claim certification).
- Performance target: guest scene interactive within 3 seconds on a representative mid-range device/network once assets are cached; measure and report actual results. Local actions respond within 200 ms target; AI separate and non-blocking.
- Availability: stable public HTTPS URL during judging, fallback if AI/backend limits reached.
- Privacy: synthetic data only; collect only needed login/attempt data; no real patient upload, no unnecessary free-text retention.
- Safety: educational banner, reviewed sources/version, clear feedback limits; no diagnostic/treatment claims, no clinical use.
- Security: server authorization, input validation, rate limits, no exposed credentials, dependency scanning.
- Cost: Basic plan, no unapproved billable resources; bounded AI requests; monitor metered usage.

## 7. Validation and impact plan

Recruit 3–5 consenting adult emergency medicine learners and at least one qualified instructor if feasible (proposed target, not completed). Use a scripted usability session on synthetic scenarios. Record completion rate, time to finish, confusion points, ability to identify missed steps, and qualitative instructor feedback; report sample size and limitations. A paired pre/post knowledge exercise may be proposed only with instructor oversight; do not infer clinical competence from scores. No real identities or sensitive data in demo evidence.

Release requires clinical reviewer approval for each public version, guest smoke tests, mobile and keyboard checks, and honest cost/evidence reporting.

## 8. Open decisions

See [M0 owner decisions](M0.md) for eligibility, review, rights, design and guest visibility. Before persistence, confirm authentication configuration, retention and deletion. Recruit consenting pilot participants and assess optional live AI separately. The approved cash limit is USD 0.
