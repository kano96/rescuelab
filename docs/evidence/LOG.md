# RescueLab evidence log

## 2026-12-17 — M0 eligibility and local tooling

Baseline reviewed at `abc0024`. The [competition rules](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules) exclude specific places of residence. Ecuador is absent from that list. Personal eligibility remains unverified. Participants must be 18 or older, have a Builder Center profile and meet Amazon employment, family and household restrictions. One entry per person or team, up to five members.

### Installation evidence

Installed the [official AWS toolkit](https://github.com/aws/agent-toolkit-for-aws/tree/bb3910f9aa7812dd508ac84823e1416a346c6482) in Codex CLI 0.150.1 on Windows. Retried the marketplace checkout with Git long paths enabled for that process only. Selected output below omits local paths.

```text
> codex plugin marketplace add aws/agent-toolkit-for-aws
Added marketplace `agent-toolkit-for-aws` from https://github.com/aws/agent-toolkit-for-aws.git.
> codex plugin add aws-core@agent-toolkit-for-aws
Added plugin `aws-core` from marketplace `agent-toolkit-for-aws`.
> codex plugin list
aws-core@agent-toolkit-for-aws                  installed, enabled  1.4.0
```

The installed `skills/aws-amplify/SKILL.md` (metadata version 3) and official checkout both produced SHA-256 `A8363F570D7A59E9E2D8A22CD27ABEFBBC981F142ED408AC5B3BEA0F7DF06663`.

### Planning use and remaining evidence

Read the installed skill and its getting-started reference directly for a local RescueLab preflight. Selected Gen 3 for the new web project. AWS CLI 2.32.16 rejected `aws amplifygen3 help` with `Found invalid choice 'amplifygen3'`. Active Node.js 20.19.0 falls below the [Next.js tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) minimum of 22.12. npm 10.8.2 meets the npm 10 minimum. Update the CLI and select a compatible Node release before setup.

No account checks, provisioning, application initialization or build performed. Capture separate proof of actual skill use during application development with the corresponding commit before submission.

## 2026-12-17 — M0 runtime upgrade and Gen 3 checks

NVM for Windows 1.2.2 installed and activated [Node.js 24.24.0 LTS (Krypton)](https://nodejs.org/en/download/archive/v24.24.0) x64. Node.js 20.19.0 remains installed. The active versions meet the [Gen 3 Next.js tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) minimums of Node.js 22.12 and npm 10.

```text
> nvm current
v24.24.0
> node -v
v24.24.0
> npm -v
11.21.3
> codex --version
codex-cli 0.178.0-alpha.5
> codex plugin list
aws-core@agent-toolkit-for-aws                  installed, enabled  1.4.0
```

Switching Node versions changed the resolved Codex command from the Node 20 installation to the bundled desktop executable. The local plugin remained enabled.

The [AWS CLI v2 Windows MSI](https://awscli.amazonaws.com/AWSCLIV2.msi) had a valid Amazon Web Services, Inc. Authenticode signature. The initial standard-user upgrade returned MSI 1603 with error 1730 because replacing the system-wide installation required elevation.

Windows reported the elevation prompt was canceled. The final local check confirmed that Gen 3 remains blocked pending an administrator-approved AWS CLI upgrade.

```text
> aws --version
aws-cli/2.32.16 Python/3.13.11 Windows/11 exe/AMD64
> aws amplifygen3 help
aws: [ERROR]: argument command: Found invalid choice 'amplifygen3'
```

No AWS account access, resource creation, application code, initialization or build during this attempt.

## 2026-12-17 — M0 AWS CLI retry and Gen 3 verification

Revalidated the Amazon Web Services, Inc. signature and ran the Windows MSI with administrator approval. Installer exit code 0. AWS CLI upgraded from 2.32.16 to 2.44.2. Node.js v24.24.0 and npm 11.21.3 remained active.

```text
> aws --version
aws-cli/2.44.2 Python/3.14.10 Windows/11 exe/AMD64
```

The restricted shell reported exit code 0 but failed to render help. Repeated the checks outside the sandbox with Amplify telemetry disabled and verified the actual help headings and output lengths.

| Local command | Exit code | Heading | Lines |
|---|---:|---|---:|
| `aws amplifygen3 help` | 0 | amplifygen3 | 77 |
| `aws amplifygen3 local init help` | 0 | init | 225 |
| `aws amplifygen3 deploy help` | 0 | deploy | 485 |

The local Gen 3 CLI prerequisite is satisfied. Only help was requested. No AWS account access, initialization, build, deployment or resource creation. Account permissions, plan availability and end-to-end deployment remain unverified.

## 2026-12-17 — M0 account and cost preflight

The default CLI context had no credentials or region. The single existing named profile specified `us-east-1` but STS rejected its credentials (`InvalidClientTokenId`). No credentials, account identifiers or profile owner details are recorded. A separate local CLI profile does not isolate billing.

The [Amplify pricing guide](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) describes Basic as the free default with no paid overage option. Allowances are shared across regions in the account. Separate services including CloudWatch Logs, Route 53 and connected AWS services may incur charges. The [Amplify usage page](https://console.aws.amazon.com/amplifygen3/plan/usage) is the account-specific check. The AWS account plan and the Amplify plan are separate. A zero incremental spending target is a project decision, not an account-wide spending cap.

### Verified console observations and spending decision

The owner signed in to the new project account in the AWS console. Billing showed an active AWS Free Plan with 183 days remaining, available promotional credit and zero credit used. Additional activity rewards were unearned. Personal billing amounts and identifiers are omitted from this public repository.

The console showed Ohio (`us-east-2`). Amplify Gen 3 displayed Basic and the following current-cycle usage. This is a point-in-time observation, not a billing forecast or a deployment region decision.

| Metric | Used | Allowance |
|---|---:|---:|
| Active CPU | 0 | 18,000 vCPU-seconds |
| Backend capacity | 0 | 200 BCU-hours |
| Backend database storage | 0 | 2 GB-months |
| Compute memory | 0 | 1,440,000 GB-seconds |
| Data transfer | 0 | 100 GB |
| Requests | 0 | 1,000,000 |

Verified console read access to Free Tier status, credits, Amplify plan and usage. The separate CLI login did not complete and was canceled. No new CLI profile was saved. CLI identity, IAM role creation, role passing and deployment permissions remain unverified. No account changes, resource creation, Cost Explorer activation, application code or deployment.

Owner permits eligible promotional credit consumption with USD 0 authorized out-of-pocket charges. Keep AWS Free Plan and Amplify Basic. Before any separately approved provisioning, recheck both plans, remaining time, credit coverage and balance. Stop if coverage is uncertain. Avoid paid upgrades and [automatic upgrade triggers](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html), including joining AWS Organizations. Access can end before the displayed deadline if credits run out.

### M0 follow-up — CLI login and IAM verification (2026-12-17)

Interactive AWS CLI login succeeded with a dedicated local profile. STS matched the project account previously observed in the console. Account identifiers, credentials, principal details and account security settings are excluded from this public log.

| Read-only check | Result |
|---|---|
| STS GetCallerIdentity | Project account matched |
| Configured profile region | Ohio (`us-east-2`) |
| Free Tier GetAccountPlanState | FREE, ACTIVE |
| Amplify Gen 3 ListApps in Ohio | Success, zero apps |
| IAM GetAccountSummary, ListRoles, GetPolicy | Success, no policy attached or changed |

The Free Tier result refers to the AWS account. The Amplify Basic evidence remains the earlier console observation. The regional read check does not prove deployment authorization.

Compared the [Amplify permissions example](https://docs.aws.amazon.com/amplify/latest/userguide/security_iam_id-based-policy-examples.html) with the [Gen 3 actions reference](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amplifygen3.html). No suitable deployment principal was available for [IAM policy simulation](https://docs.aws.amazon.com/cli/latest/reference/iam/simulate-principal-policy.html). Before deployment, verify a dedicated least-privilege identity against the chosen workflow. Check app, environment and deployment creation and reads, role lookup and passing, and role creation and policy attachment only if the selected setup requires them. Never use a deployment as a permissions test.

No AWS resources, permissions, subscriptions or application files changed. No billable workload, build, paid cost query or live deployment was started. This entry records CLI readiness for reads only.

### M0 — CLI session cleanup

Ran [AWS CLI logout](https://docs.aws.amazon.com/cli/latest/reference/logout/) for the project profile only (exit 0). A subsequent STS identity check failed locally because the cached login token was absent. The local profile was preserved. This check does not establish browser sign-out or revocation of other sessions. No credentials or MFA enrollment data are stored here.

The owner completed MFA enrollment. The AWS console independently showed the successful assignment message and one registered device.

### M0 — Limited development identity

The IAM console confirmed one dedicated IAM user and one inline policy. The policy allows [same-device CLI sign-in](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sign-in.html) for the project account in Ohio and `amplifygen3:ListApps` with `aws:RequestedRegion` restricted to `us-east-2`. It grants no deployment, IAM administration, billing or plan changes. No long-lived API keys were created. The permission to list apps covers the region, not an individual app. The [IAM service](https://aws.amazon.com/iam/faqs/) has no additional service charge.

### M0 — Development CLI identity check (2026-12-17)

The first browser authorization returned a principal other than the expected IAM user. The STS identity check stopped the test before any Amplify query. Scoped CLI logout succeeded (exit 0). A second STS check confirmed that the cached token was absent. A CLI profile name alone does not establish the caller's identity.

After the owner confirmed signing in with the dedicated IAM user and MFA, AWS CLI 2.44.2 completed a new browser login (exit 0). STS matched both the expected IAM user ARN and project account before the read checks. The configured region was Ohio. MFA use was reported by the owner, not inferred from STS.

| Read-only check | Expected | Observed |
|---|---|---|
| STS GetCallerIdentity | Dedicated IAM user in project account | Matched |
| Amplify Gen 3 ListApps in us-east-2 | Allow | Exit 0, zero apps |
| Amplify Gen 3 ListApps in us-east-1 | Deny | Exit 250, not authorized for ListApps |
| Amplify Gen 3 GetApp in us-east-2 | Deny | Exit 250, not authorized for GetApp |

Both denials explicitly cited missing identity-based authorization for the requested action. These checks confirm the tested regional and action limits only. No writes, provisioning, deployment, paid queries, or subscription changes were attempted. The successful local sign-in used temporary credentials. No secrets or account identifiers are included.

## 2026-12-17 — M1 local Signal Ridge build

**Implementation commit:** [`bdf58cf`](https://github.com/kano96/rescuelab/commit/bdf58cfa3dad5d511c660da88bef3730b7f1ae7b) — `feat: implement RescueLab local simulation vertical slice`. The public source includes the MIT license, lockfile, README and tests. The application has not been deployed.

The owner authorized local development of a non-clinical fixture during reviewer recruitment. The installed AWS Core 1.4.0 Amplify skill and its [setup reference](https://github.com/aws/agent-toolkit-for-aws/blob/bb3910f9aa7812dd508ac84823e1416a346c6482/plugins/aws-core/skills/aws-amplify/references/getting-started.md) guided the Next.js adapter decision before scaffolding. Selected Next.js 16.5.3, kept the package build command as `next build` and left the Gen 3 adapter out of application dependencies and Next configuration. AWS initialization, packaging and deployment were outside scope.

| Local verification | Observed |
|---|---|
| TypeScript, ESLint, production build | Passed with Node 24.24.0 and npm 11.21.3 |
| Node tests via tsx | 10 passed, including canonical replay, time limits, scoring, invalid inputs and session recovery |
| Playwright on installed Chrome | 6 passed against the local production server. Guest path at 360, 768 and 1366 px, reduced motion, dialog focus, synthesized visibility change, pause, refresh, blocked storage, invalid checkpoint, timeout, debrief and retry |
| Local timing observations | At those three widths respectively, 90/61/64 ms from Start click automation to enabled scanner and 44/33/158 ms for scan click through receipt assertion. One run per width, including Playwright overhead and excluding page load. |
| Production dependency audit | npm reported zero known vulnerabilities at check time |

First browser pass caught missing keyboard focus restoration and ambiguous alert selectors. Fixed and reran the suite. Separate visual inspection covered landing, simulation and debrief. A loopback guest run showed no external page requests. No cloud calls or services were required for the simulation. No live AI, clinical evidence, user pilot, physical-device performance claim, screen reader certification or public preview is implied.

### M1 closeout review — 2026-12-18

Verified that HEAD and the local tracking reference for origin/main both resolved to [`bdf58cf`](https://github.com/kano96/rescuelab/commit/bdf58cfa3dad5d511c660da88bef3730b7f1ae7b) before this documentation update. Repeated the checks against that source using the existing dependency installation.

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint`, `npm run build` | Passed |
| `npm test` | 10 passed, 0 failed |
| `npm run test:e2e` | 6 passed, 0 failed in Chrome |
| Guest journey at 360, 768 and 1366 px respectively | Start to scanner 89 / 62 / 63 ms. Scan to receipt 49 / 48 / 162 ms. Single local samples with automation overhead. |
| Additional keyboard check at 360 px | After the local page loaded, disabled networking in the test context. Used Tab, Shift+Tab and Enter to complete the drill, reach 100% and verify a clean retry. An initial forward-only probe lost document focus. |

**Decision proposed:** accept the local engineering slice and proceed to [M2 preparation](../ROADMAP.md). Signal Ridge tests the mechanics and counts as zero reviewed medical cases. The timings cover interaction after load. The representative device and network target remains unverified. T05 (cloud preview) remains deferred. This review made no AWS calls, infrastructure changes or deployments.

## 2026-12-18 — M2A local ambulance orientation

The owner approved local M2A while recruiting a clinical reviewer. The working tree builds on M1 (`bdf58cf`). The default route now features an illustrated fictional adult in an ambulance. Signal Ridge remains available at `/signal-ridge` for regression tests. No AWS calls, new dependencies, deployments or public release.

| Check | Local result |
|---|---|
| TypeScript, ESLint and production build | Passed. Both routes generated locally. |
| Unit tests | 13 passed, including M1 schema 1 replay and event references, incompatible scenarios, restricted inputs and offline review metadata. |
| Chrome with reduced motion | 9 passed. Tested the interview, five unavailable channels, gated observations, pause, refresh, chronological debrief, retry and discard at 360, 768 and 1366 px. The first run caught a lost M1 checkpoint warning. Preserved the warning and reran all tests successfully. |
| Visual review | Checked the briefing and running workspace at 1366 × 900. |

The five-minute practice timer has no clinical meaning. No symptoms, clinical readings, treatment effects, scores or patient outcomes were modeled for the orientation. The [worksheet](../CLINICAL_REVIEW_TEMPLATE.md) is blank. The offline gate checks structure and matching review metadata using abstract fixtures only. Reviewer selection, clinical model, expected path comparisons, permission for browser-visible answers and exact case approval remain open. Reviewed clinical cases remain at zero.

## 2026-12-18 — M2A exit review

Reviewed [01e3c36](https://github.com/kano96/rescuelab/commit/01e3c36105cf3af7f6771c40b00c794997f0ae51) on main, following [fa52d43](https://github.com/kano96/rescuelab/commit/fa52d43). HEAD and the local origin/main reference matched before this documentation update.

| Area | Evidence and limits |
|---|---|
| Guest flow | The landing at `/` links to the briefing at `/ambulance`. The workspace starts light and offers a dark theme. The development URL is [127.0.0.1:3189](http://127.0.0.1:3189). One featured exercise is available. A clinical catalog is absent. |
| Verification | The pre-commit run passed ESLint, TypeScript, production build, 13 unit tests and 9 Chrome tests. The [ambulance journey](../../tests/ambulance.spec.ts) covered 360, 768 and 1366 px, both theme switches, retained interview feedback, five channels, notes, recovery, debrief and retry. This review reran the 13 unit tests with zero failures. No full accessibility audit is claimed. |
| M2A checks 1 and 3 | Shared lifecycle and replay, the M1 score and event references, and the unscored ambulance orientation have local test evidence. The orientation supplies no clinical measurements or treatment effects. |
| M2A check 2 | [Offline validation](../../src/scenarios/review.ts) checks references, version, scope and SHA-256 against a supplied record. [Synthetic tests](../../tests/ambulance.test.ts) exercise rejection paths. Only tests call the approval helper. No end-to-end selection or publication safeguard has been demonstrated. |
| M2A check 4 | The [blank worksheet](../CLINICAL_REVIEW_TEMPLATE.md) exists. Trace summaries are strings. The validator does not execute or compare ordered paths. Browser visibility of practice answers remains an owner decision. |

**Recommendation.** Accept the local interface and keep M2A closure pending the [local exit checks](../ROADMAP.md#m2a-technical-closure--local-only). M2B awaits a qualified reviewer and agreed case scope. Zero cases have clinical approval. T05 remains deferred. This review made no AWS calls, deployments or infrastructure changes.

## 2026-12-18 — M2A technical closure in the local working tree

The owner accepted browser-visible educational practice answers and rules. The following changes follow [01e3c36](https://github.com/kano96/rescuelab/commit/01e3c36105cf3af7f6771c40b00c794997f0ae51) and supersede the pending items in the exit review above. They are separate from that commit.

| Check | Observed result |
|---|---|
| [Offline selection](../../tests/ambulance.test.ts) | One distinct synthetic case passed. Missing decisions, malformed JSON, drafts, withdrawals, stale versions, changed bytes and incomplete scope failed. Withdrawing the remaining decision yielded an empty selection. The separate register is trusted input and is never returned. |
| [Worksheet rehearsal](../../tests/review.test.ts) | Signal Ridge baseline verified at 2 seconds with event references 2, 3, 4, 6. Adverse path timed out at 180 seconds with only event 2 credited. Alternative verified at 2 seconds with references 3, 2, 4, 7. Tests compared messages, actions, elapsed times, visible signal, terminal reason, score, evidence and replay. An intentional discrepancy was detected at step 2. |
| [Accessibility](../../tests/accessibility.spec.ts) | Chrome with reduced motion in both themes. Keyboard focus returned after pause and scene dialogs. Checked the first monitor channel description, retained focus, 320 px reflow and sampled text contrast of at least 4.5 to 1. At 1280 px with 200% CSS zoom, monitor content initially overflowed. Container queries corrected the issue. These checks do not constitute a full accessibility audit. |
| Local verification | TypeScript, ESLint, production build, 18 unit tests and 11 Chrome tests passed. The [worksheet](../CLINICAL_REVIEW_TEMPLATE.md) includes a private meeting guide and blank per-step comparison table. |

M2A technical preparation is complete locally. The synthetic selector has no public export integration. The radio rehearsal provides no clinical validation. M2B depends on a qualified reviewer and agreed case scope. Zero clinical cases approved. No AWS calls, infrastructure changes, deployment or external publication.

## 2026-12-18 — Local equipment demonstration

Recorded in [000e17f — interactive monitor demo](https://github.com/kano96/rescuelab/commit/000e17f5c339fdacc1be7effaf0e986492cccfb5). The push was verified against GitHub main. At the subsequent M2B readiness review, HEAD and the local origin/main reference still matched this commit. All 19 unit tests passed again. The Chrome, lint, type and build results below come from the implementation run.

The owner authorized a technical sensor demonstration while awaiting clinical review. Orientation 1.1.0 uses a separate browser checkpoint. Five independent virtual connections share one active test. The same synthetic geometric animation is used across channels. The four-second timer counts active practice time only. No patient measurements, waveforms, outcomes or scores are generated.

- 19 unit tests passed, including independent sensor states, interrupted tests, rejected inputs, cancellation and replay.
- 13 Chrome tests passed after limiting the reading count assertion to the monitor to exclude log entries. The equipment tests covered 360 px with reduced motion and 1366 px with animation, signal loss, reconnect, pause, reload, completion, debrief and reset. Reviewed the desktop and mobile layout locally.
- ESLint, TypeScript and production build passed. No new dependencies, deployment or AWS calls. Clinical integration remains pending.

### M2B readiness review

The [monitor engine](../../src/engine/ambulance.ts) records equipment state only. Test completion supplies no observation. [Schema 1](../../src/scenarios/review.ts) validates references and approval metadata but stores timing, changes and path expectations as text. The [replay tests](../../tests/review.test.ts) exercise the radio engine only. These are the starting points for [local preparation](../ROADMAP.md#m2b-local-preparation-completed-with-abstract-fixtures). T08 remains open with zero approved clinical cases. This review changed documentation only and made no AWS calls or deployments.

## 2026-12-18 — M2B local technical preparation

The owner approved four local tasks after 000e17f. The technical preparation was committed in [e27f703](https://github.com/kano96/rescuelab/commit/e27f703c52733e6ba76eae26cda4510f91dc4899) and verified on GitHub main. No clinical case was created or approved in that commit.

| Check | Result |
|---|---|
| [Versioned trace input](../../tests/fixtures/radio-traces.json) | Standalone expected events with explicit seconds, sequence, visible state, messages, outcomes and criterion references. Tests reject unsupported versions, invalid ordering, ambiguous units and unknown references. Existing M1 replay still passes. |
| [Offline comparison](../../scripts/radio-review.ts) | npm run review:demo passed baseline, adverse and alternative radio paths. The ignored local JSON report includes the input hash, expected and replayed steps and first difference. Tests cover missing disclosures, rejected actions, missing steps and evidence differences. |
| [Equipment display](../../src/features/monitorDisplay.ts) | All 25 combinations of five channels and five equipment states returned an unavailable observation even with an extraneous injected display field. No clinical value source is connected. |
| [Private handoff rehearsal](../../src/scenarios/review.ts) | Abstract switch tests rejected legacy approvals, edits to case or trace bytes, changed engine, model, rubric or trace versions, and withdrawal. The synthetic report and sentinels were ignored by Git. After building, npm run review:assets found no known markers in 55 browser assets and prerendered files. This scan covers specific markers only. |

22 unit tests and 13 Chrome tests passed. ESLint, TypeScript and production build passed. No new dependencies, AWS calls, deployments or external publication. T08 remains open. A qualified reviewer must agree on scope, sources and independent expected paths before clinical integration.

## 2026-12-18 — Private interview preparation

The owner requested exploratory work before reviewer recruitment is complete. An unreviewed question workshop was kept outside the repository and application. An offline Chrome check at 360 px confirmed six selectable topics, reset and horizontal fit. This checks interface behavior only. No patient findings, clinical rules, interventions or scoring were added. T08 and public release remain pending clinical review.

## 2026-12-18 — Local preliminary interview integration

The technical integration was committed as [5c7bf64](https://github.com/kano96/rescuelab/commit/5c7bf64e43b5be564c6f4ca7f7e071f353466af3). GitHub main was verified at push time. The seven committed files excluded the private draft and its local pointer. The checks below describe the implementation run.

The owner authorized an unvalidated interview in the local ambulance workspace only. The development-only loader requires a same-origin request on the loopback development port. The source JSON stays outside the repository. Git ignores the local path pointer. A separate checkpoint keyed by content hash holds commands without the interview text. Clinical validation is pending. No grading, patient findings or treatment simulation have been added.

- Manually exercised the development workflow with Chrome automation at 360 and 1366 px. Checked six topics, source notes, reload and resume, theme switching, chronological log, reflection and retry.
- 23 unit tests and 14 production-mode browser tests passed. The production endpoint returned 404 and the selector remained absent. ESLint, TypeScript and local production build passed.
- Checked 240 public and production output files for the draft title, questions, reflection, context and source URLs. No matches. This targeted check does not replace release review.
- No deployment or AWS calls. T08 remains open.

### M2B to M3 readiness review

HEAD and the local origin/main reference both matched 5c7bf64 before these documentation edits. Reran the 23 unit tests with zero failures. The earlier 14 browser tests were not rerun during this review.

The local interview records selected questions and displays source notes. It does not establish patient findings. The [monitor adapter](../../src/features/monitorDisplay.ts) always returns an unavailable observation. The [comparison runner](../../scripts/radio-review.ts) executes Signal Ridge, and the [approval selector](../../src/scenarios/review.ts) is still offline. None of these checks constitutes clinical approval. Zero cases approved. See the [handoff checklist](../ROADMAP.md#m2b-exit-and-m3-preparation) for dependencies and proposed local work. This review changed documentation only, with no deployment or AWS access.

## 2026-12-18 — M3A local guest practice and interactive review

Recorded in [794c38c — immersive simulation and interactive debrief](https://github.com/kano96/rescuelab/commit/794c38c9db69f0beec825442f9bf1745b79cc791). GitHub main matched this commit at push time. The 14 staged files were checked against 24 private draft markers with no matches. The following results are from the implementation run.

Owner authorized local experience work in parallel with reviewer recruitment. Changes follow 5c7bf64. The [debrief](../../src/features/SessionReview.tsx) uses [command replay](../../src/features/reviewEvents.ts) at the selected event. Filters change navigation only. The first mobile run exposed horizontal overflow from a shared two-column definition list. A scoped single-column layout resolved it.

- 24 unit tests passed, including same-second equipment changes, future-note isolation and immutable replay. TypeScript, ESLint, build and diff checks passed. The existing marker check reported no known review markers in 55 browser assets and prerendered files.
- All 16 Chrome cases individually reported success after the layout fix. The sandbox runner stalled during server shutdown and was interrupted after those results. A full rerun completed normally with 16 passes in 32.2 seconds. Covered 320 px keyboard and zoom checks, 360 and 1366 px debrief navigation, filters, slider, notes, sensor history, retry and the guest journey at 768 px. No extra screenshot review was completed.
- One local Chrome run on loopback after a warm reload measured 78 ms at 360 px and 74 ms at 1366 px from the start-button automation to an enabled question. Click to caption DOM mutation took 2 ms at both widths. These samples exclude page load and do not measure completed paint or real device and network performance.
- [Usability protocol](../M3A_USABILITY.md) prepared. No participants or representative device results. No private draft text added, clinical findings, scoring, external publication, AWS calls or deployment. T08 and authorized preview verification remain open.

### M3A readiness review

Before these documentation edits, HEAD and the local origin/main reference matched 794c38c. All 24 unit tests passed again. The 16 Chrome results above were not rerun during this review.

| Area | Evidence and outstanding work |
|---|---|
| Practice and debrief | Local functionality demonstrated. [Unit tests](../../tests/ambulance.test.ts) distinguish events within one second and prevent future notes from appearing in earlier states. [Browser tests](../../tests/ambulance.spec.ts) exercise filters, event controls, equipment history and retry. |
| Accessibility and layout | [Keyboard checks](../../tests/accessibility.spec.ts) exercise focus and dialogs. The interactive review test mixes clicks with a slider keypress. A complete keyboard-only journey, screen reader check and additional visual review remain unverified. |
| Performance | The warm-start and DOM samples above do not establish the [PRD targets](../PRD.md) on representative hardware. Record device, browser, cache and network conditions with repeated measurements. |
| Usability | The script is ready. No participant outcomes exist. Keep pilot evidence separate from automated checks and clinical validation. |

Recommendation: accept the feature work and keep M3A verification open. See the [local checklist](../ROADMAP.md#m3a-verification-plan). No clinical review, outreach, AWS access or deployment occurred in this review.

## M3A local verification

Recorded in [ec582ac — fix: improve M3A accessibility and verify recovery and performance](https://github.com/kano96/rescuelab/commit/ec582ac0a65451d1bdef19991eaa3112d24bf2a9). GitHub main matched the full commit at push time. The 11 changed files cover the interface, tests and documentation. The private review directory stayed excluded. Results below come from the implementation run.

2026-12-18 · Local working tree based on 794c38c. Synthetic orientation only. Lint, type checking, 24 unit tests, production build and all 25 Chrome tests passed. No clinical approval, AWS operations, deployment or participant sessions.

1. **Keyboard and layout.** The [practice suite](../../tests/practice.spec.ts) navigated from landing to retry by keyboard, including signal loss, reconnect, note entry, pause, reload, resume, filtering and slider controls. Focus stays on the test control and moves to reconnect after signal loss. The timeline uses one tab stop and supports arrows, Home and End. Status updates exclude repetitive countdowns. Layout checks covered 320, 768 and 1366 px, both practice themes, long content and review. The accessibility suite also covered 200% zoom. Fixed narrow toolbar wrapping and split timestamps. Actual speech output remains unverified.
2. **Recovery.** Checked immediate exit with empty filters, damaged checkpoints, blocked storage with in-memory timeout and retry, and a restored 500-event history with repeated timestamps. Unit coverage includes historical note isolation.
3. **Performance.** The [benchmark](../../tests/performance.spec.ts) ran five warm reloads per condition against the local production build on Windows with Chrome 159.0.8154.107. Entry starts at navigation to /ambulance, includes automated start, and ends after the first question is enabled, the scene image decodes and two animation frames pass. Feedback measures question click to updated caption plus two frames. These are rendering proxies. Each attempt was discarded through the UI before the next sample.

| Conditions | Entry median (range), ms | Feedback median (range), ms |
|---|---:|---:|
| Desktop 1366 × 900, unthrottled | 136 (120–138) | 30 (30–30) |
| Emulated 390 × 844, 4× CPU slowdown, 100 ms latency, 4 Mbps down / 1 Mbps up | 442 (420–560) | 42 (40–42) |

All local samples fell below 3 s entry and 200 ms feedback. Cold starts, the landing journey and representative physical device performance are outside these measurements.

4. **Pilot preparation.** The internal automated walkthrough exercised the five [script](../M3A_USABILITY.md) task groups from asking a question through retry. It checks interface behavior only. Comprehension, confusion and independent completion require consenting participants and separate authorization. No recruitment occurred.

Local automated checks are complete. Keep manual verification open for screen reader speech and representative device/network measurements. Clinical review remains a separate release gate.

### M3B readiness review

2026-12-18 · HEAD and the local origin/main reference matched ec582ac. The [offline selector](../../src/scenarios/review.ts) has [unit coverage](../../tests/ambulance.test.ts) but no guest application caller. The next gap is verifying what reaches the guest across navigation, reload and retry. See the [proposed local scope](../ROADMAP.md#m3b-local-integration). T08 remains open with zero approved clinical cases. Documentation review only. No tests rerun, clinical data added, AWS access or deployment.

### M3B local rehearsal

Recorded in [b341a51 — feat: prepare M3B versioned scenario catalog and guest journey safeguards](https://github.com/kano96/rescuelab/commit/b341a51b25f0f4ffa860e10d96556f300b3af5fb). GitHub main matched the full commit at push time. The 15 changed files excluded the private review directory. Test counts below are from the implementation run.

2026-12-18 · Working tree based on ec582ac. Owner authorized synthetic local integration only. No clinical cases approved. No AWS operations or deployment.

- The [offline projection](../../src/scenarios/review.ts) exports only ID and version from a current match. The [test builder](../../scripts/catalog-test.ts) substitutes that projection in a temporary copy. The abstract switch bundle exercises selection only. Its identity drives the existing unscored orientation, with no clinical behavior or monitor readings.
- Both [isolated Chrome tests](../../tests/catalog.spec.ts) passed. Missing, withdrawn, modified, older and ambiguous selections remained unavailable with saved attempts. The matching entry survived interview, equipment use, pause and reload. The debrief equipment reference and message matched engine replay. Retry retained the version and cleared earlier actions.
- The isolated scan found the intended synthetic marker and no known private or rejected markers across 65 files. The ordinary build cleared the temporary copies. Its 55 scanned browser assets and prerendered files contained none of the listed markers, including the synthetic ID. This is a targeted check, not a general secret scanner.
- Availability is evaluated against the catalog shipped with the build. Test withdrawal by excluding the entry before building. A future clinical release needs a process for updating distributed catalogs and invalidating old versions. No live revocation service exists.
- Ordinary regression results were 25/25 unit tests and 26/26 Chrome tests. Lint, type checking and production build passed. T08, representative device checks, screen reader speech and participant testing remain open.

### M3B exit and M4 readiness review

2026-12-18 · Before documentation edits, HEAD and the local origin/main reference matched b341a51. The four local rehearsal checks passed. The [ordinary catalog](../../src/scenarios/catalog.ts) remains empty. Neither the synthetic identity nor its successful replay establishes clinical validity. T08 still requires one signed case and T05 remains deferred.

The [M4A proposal](../ROADMAP.md#m4a-local-student-experience) covers synthetic student summaries and access tests in memory. No sign-in or dashboard route exists yet. T13 remains open. No retention period, provider, live AI or cloud work was authorized by this review. Documentation only. No application tests rerun, AWS access or deployment.

### M4A local rehearsal and M3B withdrawal

Recorded in [2d660f8 — feat: add M4A student dashboard rehearsal and scenario withdrawal safeguards](https://github.com/kano96/rescuelab/commit/2d660f814ea7de53f9cc3cdb813ccf28a6991ad3). GitHub main matched the full commit at push time. The 17 changed files excluded private review material and generated test output. Results below come from the implementation run.

2026-12-18 · Working tree based on b341a51. Owner authorized local rehearsal only. No clinical content added, participant data, credentials, cloud resources, AWS operations or deployment.

- [Student adapter](../../src/rehearsal/students.ts) and [unit checks](../../tests/student.test.ts). Replayed completed synthetic attempts produce a minimal summary with UTC completion, elapsed milliseconds, version identifiers and terminal reason. Duplicate notification of the same completed state creates one row. Retry creates another. Guest reads, foreign IDs, expired or forged tickets and late responses were rejected.
- [Isolated dashboard](../../src/rehearsal/StudentLab.tsx). Two selectable fictional identities, 15-minute simulated expiry and a 300 ms simulated load delay are rehearsal choices only. Profile switches and sign-out hide prior summaries. Reload or navigation away clears the in-memory history. Student runs bypass session storage. Guest recovery survived student practice. No real authentication, persistence or retention policy was established.
- [Chrome coverage](../../tests/student.spec.ts) included light and dark modes, 320 px reflow, keyboard activation, switching, sign-out, expiry, retry, error handling, guest fallback, back navigation and reload. The ordinary build returned 404 for /student and an empty catalog. The isolated preview was also opened at 127.0.0.1:3189/student in Chrome.
- **Withdrawal.** Playwright served a synthetic build and a second ordinary build with the entry absent. It requested the old link on the replacement build and routed catalog requests from the loaded synthetic app to the replacement response. Start, recovered resume, retry and reload were blocked. A failed catalog request also prevented student practice while default guest orientation remained available. Checks run before mounting a selected practice, on visibility restoration and cached page return, and before start, resume or retry. Refresh to obtain the latest catalog after a block. An uninterrupted foreground run has no push revocation. Hosting caches and real withdrawal policy remain unverified.
- **Results.** Lint, TypeScript, both builds, 27 unit tests, 6 isolated Chrome checks and 27 ordinary Chrome checks passed. Targeted marker scans passed across 74 isolated and 56 ordinary files. These checks cover the local adapter only. Repeat access tests with server identity and storage policies before accepting T13. T08 and T05 remain open.

### M4A exit and M4B readiness review

2026-12-18 · HEAD and the local origin/main reference matched 2d660f8 before these edits. All four authorized M4A rehearsal objectives have evidence above. Recommend closing that local scope. FR-10 and T13 remain open for real accounts and private storage.

The [adapter](../../src/rehearsal/students.ts) recognizes duplicate completion by object identity in memory. A reconstructed submission can have identical content and a different object identity. The [browser suite](../../tests/student.spec.ts) exercises expiration on the dashboard. Expiry during an active attempt and a delayed completion after switching profiles deserve separate checks before introducing a service boundary. These are coverage gaps, not observed leaks.

See the [M4B proposal](../ROADMAP.md#m4b-local-service). No application tests rerun during this documentation review. No clinical content, authentication provider, retention period, deployment or AWS resources were added or approved.

### M4B local service rehearsal

Recorded in [2071713 — feat: add M4B local student service with replay verification and privacy safeguards](https://github.com/kano96/rescuelab/commit/20717138b144e0ff6547aa83a81bfcd792294c09). GitHub main matched the full commit at push time. The 12 changed files excluded private review material and generated artifacts. The following results are from the implementation run.

2026-12-18 · Local working tree based on 2d660f8. The isolated builder adds a [loopback endpoint](../../src/rehearsal/endpoint.ts) and a [single-process service](../../src/rehearsal/service.ts). No provider credentials, real student data, cloud resources, deployment or new clinical content.

- **Ownership.** Each rehearsal page gets a separate in-memory workspace. Selecting a fictional profile rotates the session token. The service resolves ownership from the session. Sign-out invalidates that session. A new sign-in on the same page can recover that profile’s undeleted summaries before workspace expiry. Expiry uses a 15-minute test interval. The minute sweep and request-time checks remove expired workspaces.
- **Completion.** The endpoint bounds JSON to 64 KiB. The service checks the catalog and replays the versioned command sequence through the engine. It derives duration and reason, keeps a UTC timestamp and a digest alongside the summary, and discards raw commands. Replay checks consistency. It cannot prove who performed a valid command sequence or validate clinical performance.
- **Retries and privacy.** The service issues a new ID at start. Matching repeats return the previous result. Conflicting reuse fails. Deletion removes the summary and digest without reopening the ID. The dashboard offers confirmation, cancellation, retry after an unconfirmed save and a list refresh after an unconfirmed deletion.
- **Verification.** Lint, TypeScript, both builds, [28 unit and service tests](../../tests/student.test.ts) across the suite, [10 isolated Playwright checks](../../tests/student.spec.ts) and 27 ordinary Playwright checks passed. The ordinary app returned 404 for both student routes. Targeted scans passed across 75 isolated and 56 ordinary browser files. Chrome on port 3189 also completed a synthetic run and displayed the summary.
- **Failure checks.** Covered foreign IDs, independent sessions, invalid ownership fields, expiry during a paused run, stale completion, oversized requests, incompatible or unavailable versions, conflicting retries, lost save and delete responses, a delayed resubmission after deletion and guest practice with the profile endpoint offline. No provider or database enforcement was tested. T13 remains open pending owner decisions and real access tests. T08 and T05 remain separate.

### M4B exit and M5 readiness

2026-12-18 · HEAD and the local origin/main reference matched 2071713 before documentation edits. All 28 unit and service tests passed again. The scan of 56 existing ordinary build files found no known review markers. Builds and browser suites were not rerun during this review.

Recommend accepting the four M4B rehearsal objectives. One capacity risk remains for [M5A](../ROADMAP.md#m5a-local-release-checks). The [workspace](../../src/app/ambulance/Practice.tsx) resets a discarded run locally. The [service](../../src/rehearsal/service.ts) counts pending IDs toward the 100-attempt limit and removes them on successful completion or session replacement. No discard operation releases the individual ID. Repeated discards could block new starts before expiry. This finding comes from code inspection. The full boundary has not been reproduced in Chrome.

T13, clinical sign-off, real pilot participation and hosted checks remain open. No outreach, AWS access or deployment occurred.

### M2B private workshop rehearsal

The owner authorized local review of a preliminary proposal only. The Word document and case JSON stay outside Git. The development-only workshop uses the local JSON pointer described in the README. A reviewer has been identified by the owner. Professional scope, sources, exact case decisions and signed approval remain pending. Zero clinical cases are eligible for release.

The private run passed six engine checks using the draft, including three illustrative paths, measurement availability, gated responses and replay isolation. These are developer checks. Independent reviewer expectations are still required. Chrome exercised profile selection, signal loss, interview, pause, manual closure, the timed alert, timeout, retry and mobile layout. The ordinary build passed lint, type checking, 28 unit/service tests, build and 16 affected browser checks. The extended production isolation test also passed separately. A local scan of 119 files found none of 35 selected private markers. No clinical validation, public upload or AWS operations occurred.

### M5A local verification

Recorded in [71910b4 — fix: harden rehearsal capacity and automate M5A release verification](https://github.com/kano96/rescuelab/commit/71910b40e694b5ac102584565303a41ef61ececc). GitHub main matched the full commit at push time. The 12 staged files had no matches against 97 selected private markers. The following results are from the implementation run before commit.

2026-12-21 · Windows, Node 24.24.0, working tree based on [f316679](https://github.com/kano96/rescuelab/commit/f316679ea435cf33a0ee216e98c45685a4fa82fc). The owner authorized local synthetic checks while the reviewer evaluates the proposal. The private case was outside this test run. No deployment or AWS access.

**Capacity.** Before the fix, 100 begin calls with no completions left an empty history and the 101st call returned 429. The UI previously reset a discarded attempt without releasing the service reservation. The [service](../../src/rehearsal/service.ts) now discards only pending IDs from the active session. A failed discard is retried before starting another attempt. Completed summaries still require explicit deletion. Unit checks exercised workspace cleanup and simulated expiry at 100 workspaces, plus 105 discard cycles at the last available attempt slot. The isolated browser check filled 99 slots via the API, started the last run in the UI, then tested failed and successful release, saturation messaging and guest fallback. These are record limits. Production request rate controls and provider quotas remain unverified.

**Integrity.** The isolated API rejected an unexpected origin and request format, returned no-store responses and resolved two concurrent matching completions to one history entry. A delayed replay after deletion returned 404. The [restart rehearsal](../../scripts/recovery.ts) used the same loopback origin across processes. The old session was denied, a new history was empty and the guest recovered a paused attempt with its prior question intact. Guest entry, interview, debrief and retry passed on the candidate, the reconstructed f316679 baseline and the candidate again. Both versions used the installed dependencies. The branch and working files stayed in place.

**Remaining evidence.** No screen reader speech, physical phone, live advisory database, hosted cache, cloud quota, real user access or pilot results were verified here. Chrome and Edge share Chromium. Check other engines separately. Clinical sign-off and T13 remain open.

**Repeatable checks.** The full [local command](../../README.md#verification) exited successfully. TypeScript, lint, 30 unit/service tests, candidate and isolated builds, 13 isolated Chrome checks and 27 ordinary Chrome checks passed. The delayed history test held the first profile’s response until the second had loaded. The second history stayed empty. The ordinary build denied the workshop API and both student routes. Targeted marker scans passed on 56 ordinary and 75 isolated files. Candidate build orAvXa1bhGQ2K3NuTnTUQ passed before and after baseline build 5ZH8D6C5hFg4HSyjb8fHH. The ordinary suite also passed all 27 checks in Edge. Both covered keyboard navigation, reduced motion, 320 px layout, 200% CSS zoom, both themes, interrupted sessions, debrief and retry.

**Warm performance.** Five samples per condition using the [M3A measurement method](#m3a-local-verification). Desktop used 1366 × 900. Emulation used 390 × 844, 4× CPU slowdown, 100 ms latency and 4/1 Mbps down/up. All 20 local samples met the 3 s and 200 ms targets for these proxies.

| Browser and profile | Entry median (range), ms | Feedback median (range), ms |
|---|---:|---:|
| Chrome 159.0.8154.110 desktop | 135 (132–159) | 29 (27–44) |
| Chrome mobile emulation | 522 (472–599) | 41 (39–74) |
| Edge 159.0.4402.72 desktop | 149 (119–169) | 28 (28–45) |
| Edge mobile emulation | 508 (447–579) | 40 (36–41) |

### M5A exit and M5B readiness

2026-12-21 · Before documentation edits, HEAD and the local origin/main reference matched 71910b4. All 30 unit and service tests passed again. The targeted scan found no known markers in 56 existing ordinary build files. No new builds, browser runs or rollback tests were performed in this review.

Recommend closing the four automated local M5A objectives. The 97 executions reported above include the same 27 ordinary checks on two Chromium browsers. The [recovery script](../../scripts/recovery.ts) used the installed dependencies for both versions. Reproduction from a clean checkout, speech output, physical device measurements and a current dependency advisory check remain unverified. See the [M5B proposal](../ROADMAP.md#m5b-local-validation).

The owner reports that clinical review is underway. No signed decision, participant results, hosted verification or production authorization is recorded here. No private clinical files, AWS services or external participants were accessed in this review.

### M5B local validation

2026-12-21 · The owner authorized four local objectives. The [revision checklist](../M5B_CHECKLIST.md) records the initial cache failure and successful offline reproduction of 71910b4 in a second fresh export. Both builds passed, with 13 isolated and 27 ordinary Chrome checks. A separate narrow Firefox smoke test passed. Phone, speech, pilot and advisory results remain unverified.

The M5B working tree passed 34 tests, lint, types, build and the ordinary asset scan. The new local release command inventoried 448 lock entries and matched all three synthetic paths. The [pilot sheet](../M3A_USABILITY.md#blank-observation-sheet) remains blank. No private scenario, clinical approval, deployment, participant contact or cloud activity formed part of this exercise.

### M5B exit and M6 readiness

2026-12-21 · [b6cd99e — test: add M5B synthetic replay comparisons and release evidence](https://github.com/kano96/rescuelab/commit/b6cd99ea90726e320e05d1fd122461ae5b274a11) changed nine files. GitHub main matched the full SHA at push time. Before this documentation update the clean local HEAD and origin/main reference still matched.

All 34 tests passed again on b6cd99e. The release command matched all three synthetic paths and inventoried 448 lock entries. Advisory status remains UNVERIFIED. The clean browser results above belong to 71910b4. No new build or browser run was performed during this review.

Keep [M5B local verification](../M5B_CHECKLIST.md#remaining-local-checks) open. The pilot requires separate outreach authorization and consent. The owner reports ongoing clinical review. No approval is recorded. [M6A](../ROADMAP.md#m6a-local-submission-preparation) can prepare drafts while T16 and T17 remain open. No private case content, AWS access, deployment or publication was involved.

### M6A local rehearsal

2026-12-21 · [b6cd99e](https://github.com/kano96/rescuelab/commit/b6cd99ea90726e320e05d1fd122461ae5b274a11) on Windows, Node 24.24.0 and npm 11.21.3. Exported tracked files using `git archive --format=zip -o snapshot.zip b6cd99e` with the output in a fresh temporary folder. Expanded to an empty app directory. Neither node_modules nor .local-review was present. Disabled Next telemetry. Ran the following in order from the export.

```sh
npm ci --offline --no-audit --no-fund
npm run review:release
npm run typecheck
npm run lint
npm test
npm run test:catalog
npm run review:assets
npm run test:e2e
```

All commands passed. The populated cache supplied 358 packages. The ESLint deprecation and esbuild postinstall policy warnings remain open. The [M5B lock digest](../M5B_CHECKLIST.md) matched byte for byte, 448 entries were inventoried and all three synthetic paths matched. Types, lint, 34 tests, ordinary and isolated builds, 13 isolated and 27 ordinary Chrome checks passed. The targeted ordinary scan found no known markers across 56 files. No Git rollback, development server or live advisory check was exercised in this archive.

Chrome 159.0.8154.110 returned five warm samples per profile. Desktop entry ranged from 117 to 140 ms and feedback from 28 to 45 ms. Mobile emulation ranged from 420 to 561 ms and 40 to 42 ms respectively. No physical phone, speech or participant results are implied.

**Timed guest rehearsal.** Firefox 162 in a fresh headless profile, 390 × 844 frame and reduced motion. A temporary local driver scheduled 16 clicks over 165 seconds and checked horizontal overflow before each. Briefing opened at 19.4 s, start at 36.4 s, signal loss at 64.4 s, debrief at 96.4 s, equipment filter at 103.4 s, retry at 119.4 s and a fresh connection at 123.4 s. All targets were available. The remaining time was held for narration and closing. These are scripted click offsets, not user performance or recorded video duration.

The [matrix](../M6A_EVIDENCE.md), [shot list](../M6A_VIDEO.md) and [article](../M6A_ARTICLE.md) are local drafts. The README now separates archive verification from Git recovery and avoids a redundant build. Clinical approval, rights evidence, hosted proof and publication remain outstanding. No cloud services or private scenario materials were used.

### M6A exit and M6B readiness

2026-12-21 · [abfb8c0 — docs: prepare M6A submission materials and verify reproducible release candidate](https://github.com/kano96/rescuelab/commit/abfb8c09eb58f3e67bcd8de0d462796d29fd1464) changed seven documentation files. GitHub main matched the full SHA at push time. HEAD and the local origin/main reference still matched before this update. The separate local HTML presentation is outside that commit.

All 34 tests passed again on abfb8c0. The offline release report matched the three synthetic paths and listed 448 lock entries. Advisory status remains unverified. The clean builds, Chrome suites and timed Firefox run above belong to b6cd99e. This review did not repeat those runs.

Recommend closing M6A for local preparation. The README rehearsal, evidence matrix, seven narration segments with a 165-second rehearsal and English article draft are documented. The article body has 716 whitespace-delimited words excluding headings, editorial instructions and the repository link line. A local link check identified an obsolete M2A anchor, corrected in this update.

The [M6B proposal](../ROADMAP.md#m6b-local-submission-rehearsal) leaves rights clearance, final media, live links, billing evidence and submission open. Clinical review is ongoing per the owner. No private case access, AWS activity, deployment or publication occurred in this review.

### M6B local submission rehearsal

2026-12-21 · Working tree based on abfb8c0. The [handoff](../M6B_HANDOFF.md) separates evidence and editorial checks from the article. Git history and the README identify the ambulance illustration as generated with OpenAI ImageGen. The valley SVG uses internal references. Neither observation establishes distribution rights. Hold public footage pending clearance.

The draft submission check found no structural errors. It counted 721 whitespace-delimited words outside Markdown headings including the repository line. The earlier 716 count excluded that line. It matched 32 English cues to the seven script segments. Strict mode exited 1 as expected for nine pending fields. Repository URL presence does not establish public access.

The private rehearsal used the clean b6cd99e ordinary build, an isolated Chrome session and 16 automated guest actions. The [narration guide](../M6A_VIDEO.md#narration-guide-for-the-private-rehearsal) reflects the revised equipment and debrief timings. The silent VP8 WebM includes a separate caption band. Chrome reported 1440 × 1080 and 165.111 seconds with the final frame duration estimated at 125 ms. Checked frames at 2, 70, 108 and 163 seconds for framing and caption readability. No recorded voice, clinical material, physical device verification or public playback claim. The video stays in ignored local storage.

All 38 tests passed including four submission checks. Lint, TypeScript, production build and targeted marker scan of 56 ordinary files passed. No app runtime changes or full browser suite rerun. No deployment, AWS activity or external publication.

### M6B exit review

2026-12-21 · [b29c50a — test: automate submission checks and prepare M6B demo materials](https://github.com/kano96/rescuelab/commit/b29c50a9d63449628705021349702b3582a1504e) changed 11 files. GitHub main matched the full SHA at push time. HEAD and the local origin/main reference matched before this review. The private recording, clinical draft and separate local HTML presentation were outside the commit.

On b29c50a all 38 tests passed again. The release report matched three synthetic paths and listed 448 lock entries. Advisory status remains unverified. The draft check counted 721 words and 32 cues ending at 165 seconds, with no structural errors. Strict mode correctly exited 1 for the nine [pending fields](../M6B_HANDOFF.md#evidence-to-collect). The repository URL is present but anonymous access remains unverified.

**Defect at b29c50a.** A read-only test supplied checkSubmission with an in-memory copy of the handoff replacing each OPEN value with TBD. Only App and Video remained pending. Scenario, Pilot, Usage, Gross, Credits, Net and Rights incorrectly appeared complete. The actual handoff was unchanged. See [regression coverage](../ROADMAP.md#local-consolidation-during-clinical-review).

The rights inventory, private rehearsal and editorial handoff meet their local preparation objectives. Public rights clearance, recorded narration, the clinical decision, pilot and hosted evidence remain outstanding. No new build, browser suite, private case access, AWS activity or publication occurred in this review.

### M6B local consolidation

2026-12-21 · Working tree based on b29c50a. The [submission tests](../../tests/submission.test.ts) exercise blanks and mixed-case OPEN, TBD and TODO across all ten fields. The real draft passes structural checks with nine pending values. Strict mode exits 1 as expected. A complete synthetic form passes the strict decision in memory. No real evidence values changed.

**Reviewer workflow.** The [correction protocol](../CLINICAL_REVIEW_TEMPLATE.md#handling-reviewer-corrections-privately) uses a synthetic exercise. A changed expectation at baseline event 4 isolated a message mismatch linked to amber despite an unchanged score. The other two paths matched. The prior synthetic decision could not select either edited version. The original three-path release report still passed.

**Accessibility.** Local Chrome with axe-core 4.14.1 checked landing, briefing, practice, signal loss, filtered review and dark retry at 390 and 1366 px with reduced motion. The initial run reported visible label mismatches on the five sensor buttons and five filters. Native button names now include visible status and units or filter counts. The repeat found no label mismatches. A target-size warning appeared on dark retry at 390 px with the third sensor at the viewport edge. The 325 × 47 px button passed the Playwright actionability check and the warning cleared after scrolling to center. Verify touch and focus on a physical phone. Some automated contrast checks remained inconclusive. Screen reader speech remains unverified.

**Quality.** 41 unit and service tests, 13 isolated and 27 ordinary Chrome checks passed. Five warm desktop samples ranged from 116 to 145 ms for entry and 29 to 30 ms for feedback. Five emulated mobile samples ranged from 420 to 559 ms and 40 to 42 ms. Lint, typecheck and build passed. Targeted scans found no known markers in 75 isolated and 56 ordinary files.

**Release limits.** See the [rights inventory](../M6B_HANDOFF.md#rights-inventory). All six direct runtime license texts are now represented. Artwork evidence, final distribution review and a dated advisory check remain outstanding. No private clinical content, participant outreach, hosting or publication was involved. Close M6B local rehearsal only.

### M7A read-only AWS preflight

2026-12-21 · Verified the same project account in two console sessions. The AWS Free Plan was active with promotional credit remaining and no credit used. The current December bill showed no charges after tax at inspection time. The plan ends at its displayed deadline or credit exhaustion, whichever comes first. The separate credit expiration does not extend the plan. Account identifiers, personal balances and screenshots are excluded.

The Ohio Amplify Gen 3 usage page showed Basic, overages disabled and zero usage across active CPU, backend capacity, database storage, compute memory, transfer and requests. [Amplify pricing](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) excludes separately billed services such as CloudWatch Logs. Recheck [Free Plan conditions](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html) and any external dependencies before requesting authorization. No hosted workload costs have been measured.

The dedicated IAM user had MFA enabled. Its single inline policy allowed same-device CLI login and ListApps in us-east-2 only. The developer console denied cost and Amplify plan access. The policy does not authorize app, environment or deployment creation, role passing or plan changes. CLI renewal was canceled and remains unverified. No permissions changed, no paid cost API calls, no deployment and no resources created. Keep deployment on hold pending separate owner approval, a scoped permissions review and verified CLI identity.

### M7B local preview preparation

2026-12-21 · Application inputs from 7c2f882 with local preview configuration. The AWS connector could not authenticate. The owner confirmed browser authorization for the dedicated IAM profile. AWS CLI sign-in succeeded, STS matched the expected project account and development user, and Amplify Gen 3 ListApps returned zero apps in Ohio. Temporary authentication is time limited. The [permission design](../M7B_PREVIEW.md#proposed-iam-scope-for-review) was neither applied nor simulated.

Used the installed Amplify skill for configuration, packaging and rollback. The owner authorized the official adapter in a disposable local copy. Exported 40 inputs including the proposed config. Node 24.24.0 and npm 11.21.3 installed 358 locked packages offline before npx fetched adapter-nextjs 1.1.0 with AWS profile access disabled. No project dependency or lockfile changes. The existing ESLint deprecation and esbuild script warnings remain. Next.js 16.5.3 built successfully. The adapter generated 49 static assets before copying public assets, a Node.js 24 compute bundle and a deployment manifest. The local checker examined 179 files, seven route entries including framework routes, an empty catalog and matching notices.

The temporary Next.js build passed a loopback Chrome guest journey through retry. Student page, student API, private interview API and presentation URL returned 404. The initial Chrome launch rejected the packaging profile override. Retrying with Playwright's temporary browser profile succeeded. This test did not emulate Amplify routing or hosted compute.

The ordinary verify:local run passed types, lint, 41 tests, 13 isolated and 27 ordinary Chrome checks. Marker scans passed on 75 isolated and 56 ordinary files. Service restart and candidate, f316679, candidate recovery passed. The first hosted preview will have no previous deployment. No cloud rollback was attempted.

No AWS resources, IAM policies, plan changes, deployments, hosted builds, uploads or paid cost queries. The [cost review](../M7B_PREVIEW.md#financial-stop-conditions) remains a precondition for separate owner approval. The local package is not proof of future charges or AWS availability.

### M7B local closure

2026-12-21 · [7f905e2](https://github.com/kano96/rescuelab/commit/7f905e2b73615978616a951ed011d994899f93b0) matched HEAD and the local origin/main reference. The tracked config and exclusions were unchanged. All 40 newly exported files matched their counterparts in the earlier rehearsal by SHA-256. Rechecking the existing adapter output passed for 179 files, seven route entries and NodeJs-24.x. All 41 unit tests passed again. Build and Chrome results above belong to the earlier rehearsal. This comparison covers inputs only and does not establish reproducible builds.

M7B local preparation is complete. Identity was checked during the rehearsal, the package was exercised locally, and permission, cost and recovery procedures are documented. T05 remains open. Effective deploy permissions, current cost coverage, hosted routing and first-release containment remain unverified. No AWS calls or uploads during this review. [M7C](../ROADMAP.md#m7c-offline-preview-checks) is proposed only. Clinical approval remains separate.

### M7C offline results

2026-12-21 · Local work based on 7f905e2. Four [offline tests](../../tests/preview.test.mjs) passed for draft access scopes including the transfer exception, financial evidence, first-release failure handling and Git export integrity. The 40-file export passed. Added HTML and API directory, changed config and missing config were rejected. Windows blocked test junction creation with EPERM. The passing link case uses mocked filesystem metadata. The default checklist exited 1 with 13 missing financial fields and five outstanding rehearsal checks.

Typecheck, lint, 41 existing tests and the ordinary production build passed. No known review markers appeared in 56 browser assets and prerendered files. No app behavior changed. Chrome and the adapter build were not repeated. No account access, policy validation in AWS, grants, upload, provisioning or deployment. [M7C instructions](../M7B_PREVIEW.md#m7c-offline-rehearsal) describe the remaining limits. T05 and owner approval remain open.

### M7C local closure

2026-12-21 · [1a0e423](https://github.com/kano96/rescuelab/commit/1a0e423c87669d27bfcd1ba47f9c111616f57f25) matched HEAD and the local origin/main reference. Repeated 41 ordinary tests and four offline preview tests successfully. The committed revision exported 40 files matching the 7f905e2 inventory. The link case still uses simulated metadata. No new adapter build or browser run.

All four local objectives are complete. With no input the checklist exited 1 and held release. Its 13 missing financial fields and five unanswered rehearsal checks reflect absent declarations, not observed account failures. Even complete input leaves the owner hold in place. No AWS access or deployment during this review. [M7D](../ROADMAP.md#m7d-preview-readiness-review) remains proposed. T05 still requires hosted evidence.

### M7D readiness review

2026-12-21 · [Hold report](../M7D_READINESS.md) for 1a0e423. A real Windows junction was rejected in a disposable export and the clean export passed after removal. The first adapter run failed on a hash character in the sandbox path. A fresh Windows temporary export with AWS profiles disabled, offline npm and cached adapter 1.1.0 succeeded. Next.js 16.5.3, 358 locked packages, existing ESLint and esbuild warnings. The checker found 179 files, seven route entries and NodeJs-24.x. Local Chrome completed the ambulance interview step, sensor interruption, observation, debrief and retry. Catalog empty. Student page, presentation and POST to both excluded APIs returned 404.

The AWS connector failed authentication. STS via the dedicated CLI profile matched the expected user. The installed Gen 3 app list command returned no Ohio apps. The profile lacked access to list MFA devices, list inline policies and read the account plan. The owner-opened console confirmed MFA enabled and one inline policy. Financial observations remain private. The partial checklist held with eight financial declarations missing and five hosted checks unanswered. No cloud writes, policy changes, source transfers, paid cost queries or deployments.

### M7D review closure

2026-12-21 · [dccb229](https://github.com/kano96/rescuelab/commit/dccb229e09742adedfd13f86b3a369b9b7f297f2) matched HEAD and the local origin/main reference. This documentation-only commit records the earlier rehearsal of 1a0e423. All four offline preview tests passed again, including the export integrity check with simulated link metadata. Submission checks reported no structural errors and nine pending fields. No new adapter build, browser run, AWS query or deployment during closure.

The [readiness report](../M7D_READINESS.md) satisfies the M7D exit criterion with a HOLD decision. The four review areas are documented. Effective IAM authorization, financial coverage, first-release containment and publication rights remain unresolved. The earlier eight financial gaps are historical. Refresh time-sensitive evidence before any future decision. [M7E](../ROADMAP.md#m7e-first-preview-safeguards) is proposed only. T05 remains open.

### M7E offline safeguards

2026-12-21 · Working changes on dccb229. [Four decisions and unresolved evidence](../M7E_SAFEGUARDS.md). Seven preview tests passed, including sibling environments, access controls, modeled usage, simulated exposure and private file fixtures. The two-hour scenarios are hypothetical. The direct deployment ambulance remained accessible in the failure fixture and triggered escalation. No grants changed. The eight prior financial gaps were mapped to evidence and expiry rules without refreshing account data.

Rechecked the existing M7D adapter output against the expanded checker. All 179 targeted files, seven routes, empty catalog, notices and three pinned graphics passed, including a duplicate icon with matching bytes. No fresh adapter build or Chrome run. The ordinary build passed and retained its local interview handler. Its separate marker scan passed on 56 files. Typecheck, lint and 41 ordinary tests passed. No application behavior changed. No AWS queries, uploads, IAM changes, provisioning or deployment. Publication and T05 remain on hold.

### First synthetic production deployment

2026-12-22 · Owner authorized the first public synthetic release and explicitly approved production via the Amplify Gen 3 console in Ohio. [Live application](https://rescuelab.amplify.app/) from a clean export of dccb229. All 40 ZIP entries matched the verified export by SHA-256. No workspace upload, repository connection, custom domain, database or authentication feature. The clinical draft, recording, presentation and private worksheet stayed outside the ZIP.

The development profile authenticated successfully. Direct ValidatePolicy was denied. The IAM console editor reported zero errors, security findings, warnings or suggestions. A temporary Ohio grant for app creation, preview operations and source upload was limited by DateLessThan to 2026-12-22 15:40 UTC. The CLI stopped before creation when role inspection was denied. The owner-approved console flow used the new service role option without granting the development user IAM management or production deployment rights.

Production deployment cuyvh31jr1 succeeded. The console showed 20 seconds for build and 8 seconds for deployment. Chrome verified landing, briefing, interview, sensor connection and interruption, observation, debrief and retry at 00:00. Anonymous HTTPS checks at 15:18 UTC returned 200 for /, /ambulance, /signal-ridge and the empty /practice-catalog.json. GET /student and /RescueLab.html and POST /api/local-interview and /api/student returned 404.

The console still showed Free Plan and Basic with overages disabled after deployment. Immediate usage readings had not reflected the completed build. Recheck actual usage later. No clinical approval, media rights determination or contest submission is implied.

### Versioning and manual production approval

2026-12-22 · The annotated v0.1.0 tag resolves to dccb229 on GitHub. The logo change in 0449016 passed Playwright at 360 and 1366 pixels. Typecheck, lint, 41 ordinary tests, build and the 55-file marker scan passed. Seven preview tests passed. The synthetic export now contains 41 inputs.

The first Actions check failed because the hosted CLI lacked amplifygen3. The [corrected verification](https://github.com/kano96/rescuelab/actions/runs/51096925452) at 42d466d passed with pinned AWS CLI 2.44.2. Production was skipped on push. GitHub requires the owner to review the production environment and accepts main only. The IAM trust editor recommended checking subject scope and audience. The exact immutable repository and environment subject has no wildcard. The permissions editor reported zero findings. No role assumption or deployment was demonstrated by the push check. See the [release guide](../RELEASES.md).
