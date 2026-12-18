# AWS Amplify Your Ideas — submission playbook

Version 0.2 | Reviewed 2026-12-17 against the [official competition terms](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules) dated 2026-12-09.
Project: RescueLab | Individual entry | Approved category: #social-good.

Official event and rules entry: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules

## Competition requirements and evidence

The event is scheduled to close on **January 15, 2027 at 11:59 PM PST** (January 16, 2:59 AM in Ecuador mainland time). Our internal submission target is January 14 Ecuador time, regardless of official cutoff. The following are mandatory per the event overview, paraphrased here:

| Requirement | Planned evidence | Status |
|---|---|---|
| Install and use the Amplify skill through AWS Agent Toolkit | [Installation, preflight and local build use](evidence/LOG.md) linked to [`bdf58cf`](https://github.com/kano96/rescuelab/commit/bdf58cfa3dad5d511c660da88bef3730b7f1ae7b). Preserve redacted proof for submission. | Local use recorded |
| Amplify free-tier frontend | Basic observed. Capture production URL, deployment and usage evidence | Partial |
| Public availability during judging | Test fresh guest access and check for barriers to automated scoring | Pending |
| Public GitHub repository | [M1 source](https://github.com/kano96/rescuelab/tree/bdf58cfa3dad5d511c660da88bef3730b7f1ae7b) includes the README and MIT license. Recheck access and setup before submission. | M1 published |
| Public demo video | Follow the disclosure, duration and hosting checklist below | Pending |
| AWS Builder Center article | At least 500 words including running costs and required links | Pending |
| One category tag | `#social-good` | Owner approved |
| Original, previously unpublished app | Record provenance and third-party rights | Pending |

**Eligibility.** Ecuador is outside the residence exclusions. Confirm each entrant is at least 18, has a Builder Center profile, meets residence requirements and falls outside the Amazon group employee, immediate family and household exclusions. Confirm registration, one entry per individual or team, and a maximum team size of five. Keep personal evidence private. AWS may verify finalists.

**Public access is a pass/fail check.** Keep the app available to both people and automated scoring throughout January 16–February 12, 2027 (Pacific time). Verify the complete submission, including article, repository and video. Check access without a login, invitation or browser challenge. Preserve security controls and investigate any access failure before release. Follow the organizer's revision window if selected.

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

## AWS evidence workflow

1. Installation and local planning use are recorded in the [evidence log](evidence/LOG.md). Before scaffolding, load the installed skill and apply it to the Gen 3 setup decisions. Keep credentials and identity details out of proof.
2. Ask Codex to use the installed skill to plan and initialize the Gen 3 app after approval. Record date, actual tool/skill confirmation, task, redacted output, commit and relevant documentation URL.
3. Follow [Gen 3 deployment tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html), verify Basic plan, deploy preview then production under authorization, record deployment IDs and URL. Do not use prior generation instructions by accident.
4. Maintain an evidence log (suggested file created later: docs/evidence/LOG.md) with date, event, source/location, commit, test outcome, proof link, redaction/consent check. No fabricated evidence, secret values, sensitive logs or identifiable patient data.

## Video storyboard (proposed duration 2:45)

Mention the competition aloud in the opening and start the video description with `#AWSAmplifyCompetition`. This disclosure is separate from the entry category. Publish a public video on YouTube, Vimeo, Facebook Video or Youku. Keep it under three minutes and obtain rights for any third-party marks, music and other material. Avoid recording private console data.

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
6. Actual running costs, measured usage and assumptions/limits, validation results and next steps (100–150).
7. Include the designated category and direct links to the live application, GitHub repository and public demo video in the Builder Center article.

Accuracy: disclose prototype/educational limitations, actual reviewer approval and pilot scope, costs from billing not projections passed off as actual, and whether Bedrock was enabled. Cite sources and preserve asset license/attribution.

## Release checklist

- [ ] Eligibility/full terms and required account/profile confirmed.
- [ ] Confirm category, originality, distribution rights and an OSI-approved license in the public repository.
- [ ] Actual installed/used Amplify skill evidence sanitized and linked.
- [ ] Basic plan and usage verified; no unapproved metered services.
- [ ] Verify public URL in a fresh browser, complete guest journey and check automated access throughout judging.
- [ ] All public scenarios approved for exact version; no real clinical data.
- [ ] README setup and tests verified by actual execution; public repo accessible as rules require.
- [ ] App handles provider errors, quota exhaustion and guest fallback.
- [ ] Check runtime, spoken competition mention, description prefix, permitted platform, publicity and media rights.
- [ ] Publish 500+ words on Builder Center with all required topics, costs, category and three links.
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
