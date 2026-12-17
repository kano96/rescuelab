# AWS Amplify Your Ideas — submission playbook

Version 0.1 | Checked against public event overview on 2026-12-16.
Project: RescueLab | Proposed category: #social-good.

Official event and rules entry: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules

## Confirmed from public overview

The event is scheduled to close on **January 15, 2027 at 11:59 PM PST** (January 16, 2:59 AM in Ecuador mainland time). Our internal submission target is January 14 Ecuador time, regardless of official cutoff. The following are mandatory per the event overview, paraphrased here:

| Requirement | Planned evidence | Status |
|---|---|---|
| Install and use the AWS Amplify skill through AWS Agent Toolkit | Redacted screenshot or console transcript showing installation and real build task; commit references | Pending |
| AWS Amplify deployment on its free tier | Public production URL and Basic plan/usage screenshot | Pending |
| Functional public app available during evaluation | Fresh browser smoke test and URL in submission | Pending |
| GitHub code repository with README | Working link, setup instructions, reproducible commands | Pending |
| Video shorter than 3 minutes | Accessible video link, actual working app walkthrough | Pending |
| Written article of at least 500 words | Build story, problem, insight, helpful resource, lessons, costs | Pending |
| Exactly one category tag | #social-good (proposed; owner approves) | Pending |
| Original unpublished application | Originality/provenance checklist; confirm contest interpretation of publication | Pending |

Contest overview: participants age 18+ and Builder Center profile required; geographic and employment exclusions apply. **OPEN / BLOCKER:** full legal rules and Ecuador eligibility were not exposed in the retrieved overview; independently open the Rules tab and verify country, residency, age, team participation/size, employment, intellectual property, permitted AI/third-party services, content restrictions, submission format/video hosting, public repository/access, exact deadline and any other applicable requirements before substantial investment. Do not assume eligibility.

## Timeline (organizer overview)

| Milestone | Date |
|---|---|
| Launch | Dec 7, 2026 |
| Submission deadline | Jan 15, 2027 |
| Gate 1 | Week of Jan 18 |
| Gate 2 | Week of Jan 25 |
| Finalist revisions | Week of Feb 1 |
| Gate 3 | Week of Feb 8 |
| Winners announced | Week of Feb 22 |

Organizer overview describes 100 semifinalists, 50 finalists and 10 winning entries across categories. Check official updates. Category champion prize advertised as USD 15,000 cash and USD 5,000 AWS credit; runner-up USD 5,000 cash and USD 5,000 credit. No guarantees.

## Strategy for each equally weighted judging dimension

| Criterion | Proposed evidence |
|---|---|
| Innovation (25%) | Visual deterministic replay plus constrained AI, same-event trace reproducibility, explain why LLM does not control patient state |
| Execution (25%) | Public guest path, responsive original UI, robust fallback, verified tests, clear repo/README, actual Amplify setup |
| Usefulness & impact (25%) | Specific EMS student/instructor challenge and access gap, instructor validation and modest real usability metrics, transparent limits |
| Storytelling (25%) | Opening problem, visible patient/monitor action and debrief, honest lesson, demonstration not slides, explain actual cost |

## AWS evidence workflow — before writing application code

1. Open [Agent Toolkit quick start](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/quick-start.html) and follow the supported Codex setup in the actual environment. Verify versions. Install the official Amplify skill as instructed by current AWS docs. Do not paste secrets into Codex or screenshots.
2. Ask Codex to use the installed skill to plan and initialize the Gen 3 app after approval. Record date, actual tool/skill confirmation, task, redacted output, commit and relevant documentation URL.
3. Follow [Gen 3 deployment tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html), verify Basic plan, deploy preview then production under authorization, record deployment IDs and URL. Do not use prior generation instructions by accident.
4. Maintain an evidence log (suggested file created later: docs/evidence/LOG.md) with date, event, source/location, commit, test outcome, proof link, redaction/consent check. No fabricated evidence, secret values, sensitive logs or identifiable patient data.

## Video storyboard (proposed duration: 2:45)

- 0:00–0:20 — Problem and specific learner population; no unsupported stats.
- 0:20–0:45 — Open public app, select a fictional reviewed case, briefing.
- 0:45–1:35 — Show patient interaction, monitored simulated changes, two meaningful decisions, event timeline.
- 1:35–2:05 — Debrief with evidence and replay/retry; explain deterministic engine.
- 2:05–2:30 — AWS Amplify, Toolkit skill usage, optional Bedrock and truthful fallback, measured validation.
- 2:30–2:45 — Why it matters, limitations, public URL.
Verify recording length, caption readability, accessible link, audio, no private IDs/credentials; adapt to official video rules. Show real app behavior, not a mock presented as working.

## Article outline (target 700–900 words; write after implementation)

1. Specific learner problem and intended impact (100–150).
2. Product experience and demonstration (100–150).
3. Technical build including the new Amplify, skill usage, deterministic state vs AI, fallback (150–200).
4. A real insight discovered during implementation, with supporting detail (100).
5. Helpful official/community resource and lesson learned; what would change (100–150).
6. Actual running costs, measured usage and assumptions/limits; validation results and next steps (100–150).

Accuracy: disclose prototype/educational limitations, actual reviewer approval and pilot scope, costs from billing not projections passed off as actual, and whether Bedrock was enabled. Cite sources and preserve asset license/attribution.

## Release checklist

- [ ] Eligibility/full terms and required account/profile confirmed.
- [ ] Owner approves category, license, originality and rights.
- [ ] Actual installed/used Amplify skill evidence sanitized and linked.
- [ ] Basic plan and usage verified; no unapproved metered services.
- [ ] Public URL accessible in fresh browser without credentials; demo completed.
- [ ] All public scenarios approved for exact version; no real clinical data.
- [ ] README setup and tests verified by actual execution; public repo accessible as rules require.
- [ ] App handles provider errors, quota exhaustion and guest fallback.
- [ ] Demo under 3 minutes; linked and accessible.
- [ ] Article at least 500 words; covers all required topics.
- [ ] Correct single category tag; all links and fields verified.
- [ ] Submit before internal deadline; capture confirmation and submitted commit hash.
- [ ] App kept online and monitored throughout judging; finalist changes only as permitted.

## Official technical sources (checked 2026-12-16)

- [AWS announcement introducing new Amplify](https://aws.amazon.com/blogs/aws/aws-builds-new-paths-from-idea-to-app-for-developers/)
- [Amplify Gen 3 overview](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html)
- [Next.js deployment tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html)
- [Agent Toolkit quick start](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/quick-start.html)
- [Amplify pricing and limits](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html)
- [Bedrock pricing](https://aws.amazon.com/bedrock/pricing/)
- [AWS Budgets](https://aws.amazon.com/aws-cost-management/aws-budgets/)

These references inform the proposed implementation; recheck current rules, skill instructions and account-specific prices before any cloud action.
