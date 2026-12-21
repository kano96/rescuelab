# M6B editorial handoff

Working draft for #social-good. Hold publication. The [article](M6A_ARTICLE.md) describes local work. Replace local-only statements only when new evidence exists. The [script](M6A_VIDEO.md) and [English captions](M6B.en.vtt) describe a synthetic exercise. Keep the private recording outside Git.

## Evidence to collect

| Field | Value | Required evidence |
|---|---|---|
| Scenario | OPEN | Exact approved version, permitted scope and private decision reference |
| Pilot | OPEN | Consented participants, attempts, denominator per task, assistance and limitations |
| Usage | OPEN | Plan, billing period, services, usage and units |
| Gross | OPEN | Gross charges in USD before promotional credits |
| Credits | OPEN | Promotional credits actually applied in USD |
| Net | OPEN | Billed total in USD including taxes and adjustments |
| Rights | OPEN | Signed-off media inventory and final notices |
| App | OPEN | Public guest URL and dated anonymous journey |
| Repo | https://github.com/kano96/rescuelab | Verify anonymous access and submitted SHA |
| Video | OPEN | Public playback URL and actual runtime |

Keep budget, credit balance and measured billing separate. Never enter zero for missing evidence. Confirm the final category, three direct links, current rules, originality, disclosure and public access before requesting publication. Retain only redacted evidence.

## Article claim audit

| Claim | Revision and supporting check |
|---|---|
| Guest orientation, equipment loss and retry | b6cd99e [Chrome keyboard journey](../tests/practice.spec.ts) and [timed Firefox rehearsal](evidence/LOG.md#m6a-local-rehearsal) |
| Sequence protects same-second boundaries | b6cd99e [debrief tests](../tests/ambulance.test.ts) |
| Three abstract replay paths, version and byte guards | b6cd99e [comparison tests](../tests/review.test.ts) and [handoff](../scripts/handoff.ts) |
| Toolkit skill and Next build choice | bdf58cf [local build record](evidence/LOG.md#2026-12-17--m1-local-signal-ridge-build) |
| Windows archive and LF correction | 71910b4 and b6cd99e [lock evidence](M5B_CHECKLIST.md) |
| 34 passing tests in the candidate | b6cd99e clean run, repeated on abfb8c0 [before submission tooling](evidence/LOG.md#m6a-exit-and-m6b-readiness) |

The learning goal is a hypothesis. Obtain actual pilot observations before reporting impact. Replace the local hosting paragraph with measured deployment details once authorized. Disclose actual AI usage and limits.

## Rights inventory

| Item | Provenance | Release decision |
|---|---|---|
| [Ambulance](../public/ambulance.png) | fa52d43 added the file and the [README](../README.md#implementation) identifies OpenAI ImageGen. Git blob 0f6064e6663dfbbda2ca3194547a67bf07437883. | Obtain the original generation record and owner confirmation of distribution and video rights. |
| [Valley](../public/valley.svg) | 01e3c36 added the SVG. Its use elements reference internal definitions. Git blob 0d5418184bcbc32ed97171174f330b37c7e6a0cd. | Authorship and permission remain undocumented. Obtain source evidence or approve replacement. |
| [Third-party notices](../public/THIRD-PARTY-NOTICES.txt) | The local consolidation adds Next.js, React and React DOM to the Lucide, Feather, Manrope and IBM Plex Sans notices. The installed license texts for all six direct runtime packages matched after whitespace normalization. | Check the actual distribution and any additional transitive obligations. |

The rehearsal shows both unconfirmed images. Exclude that footage from any public cut until cleared. The project MIT license alone cannot establish media rights.

The lockfile has 74 non-development entries excluding the root. All have license and integrity metadata. Fourteen include LGPL terms for platform-specific image tooling. The caniuse-lite entry lists CC-BY-4.0. Check which files actually ship before finalizing notices. Metadata alone cannot establish clearance or a current advisory status.

## Offline verification

Empty cells and the exact placeholders OPEN, TBD and TODO remain pending regardless of case or surrounding whitespace. The [tests](../tests/submission.test.ts) use in-memory substitutions. Leave real handoff values open until evidence exists.

Run `npm run review:submission` for a draft check. Add `-- --strict` to fail on missing handoff values as well. The checker covers local inline Markdown links and heading fragments, script and caption agreement, cue timing, disclosure and minimum article length. External availability and evidence authenticity require separate verification. Never treat a successful command as release approval.
