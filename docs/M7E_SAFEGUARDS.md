# M7E first preview safeguards

**HOLD · 2026-12-21**. Offline review based on dccb229. No principal has been authorized to publish or restrict traffic. No live measurements in the examples. Run `node scripts/preview-rehearsal.mjs` for the arithmetic and incident, `node --test tests/preview.test.mjs` for the checks and [the adapter checker](M7B_PREVIEW.md#source-and-build-boundary) on a disposable build. A successful exercise still requires owner review.

## 1. IAM decision

Retain the [operation mapping](M7D_READINESS.md#2-authority) and the four unchanged [drafts](../scripts/preview-controls.mjs). Policy was NOT validated — manual review required before attachment.

| Phase | Offline finding | Outstanding decision |
|---|---|---|
| Inspection | App reads can enumerate environments. Deployment reads target preview only. | Accept the visibility of environment names or remove the listing step if unnecessary. |
| Bootstrap | App creation and environment creation share a draft. Neither grant covers containment. | Establish automatically created resources and defaults before considering either action. |
| Transfer | Both source operations allow the regional wildcard. The matcher accepts other app examples here. | Withhold both pending separate acceptance, time limit and review of whether the read is needed. |
| Deployment | Preview deployment only. No grant for a sibling, changing traffic, deleting an environment or passing a role. | Determine the exact client calls and role requirement. Leave PassRole out unless the role and service are independently approved. |
| Containment | No grant to read, enable or disable access control. | Confirm a separate operator and review provider prerequisites before creation. Keep reopening access outside emergency authority. |

The negative tests check only draft membership. Absence from these grants cannot establish a denial under other policies. Later review must distinguish Access Analyzer findings from effective permissions, MFA context and a specific operator's ability to restrict access. Never attempt a deployment to test permissions.

## 2. Financial decision

Both scenarios are hypothetical. Assume two hours, one initial build and one retry, 600 seconds per build at two vCPUs and 4 GB. Model 25 visits per hour, 60 requests and 6 decimal MB transferred per visit. Count every request as 100 ms at one vCPU and 1 GB. Assume 2 MB of logs per build, 2 KB per request and seven days of retention. Stress increases traffic tenfold and adds a second retry. These are planning inputs, not configured limits. Public traffic, repeated builds, background activity and log retention can exceed them.

| Scenario | Builds | Visits | Requests | Transfer | vCPU seconds | GB seconds | Log ingestion | Log volume × days |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Trial | 2 | 50 | 3,000 | 300 MB | 2,700 | 5,100 | 10 MB | 70 MB-days |
| Stress | 3 | 500 | 30,000 | 3 GB | 6,600 | 10,200 | 66 MB | 462 MB-days |

No price, credit eligibility or worst-case outlay follows from this model. The eight unresolved [M7D declarations](M7D_READINESS.md#3-financial-review) remain open. Keep evidence private. Apply the existing checklist's proposed 15-minute freshness rule to the entire snapshot, using the oldest observation. Refresh immediately before action. Invalidate earlier on any listed change.

| Declaration | Required evidence | Invalidate on |
|---|---|---|
| accountWindowCoversTrial | Actual start, end, cleanup window and plan expiry | Timing or plan change |
| eligibleCreditsChecked | Available eligible balance and applicable services | Usage or eligibility change |
| sharedAllowancesSufficient | Account usage plus bounded traffic and other workloads | Other activity or changed demand |
| computeCovered | Build and runtime settings, retries, remaining CPU and memory | Build, dependency or runtime change |
| logsCovered | Log defaults, ingestion, storage, retention and remaining coverage | Logging or retention change |
| automaticResourcesReviewed | Enumerated defaults, dependent services and operator review | Configuration or service change |
| taxExposureCovered | Applicable billing and tax treatment for all services | Billing or service change |
| worstCaseOutOfPocketUSD | Supported zero personal liability including failure and exhaustion | Any underlying uncertainty |

No current account readings were collected. Missing, expired or unbounded evidence keeps the decision on hold. The script does not control traffic, costs or the AWS account.

## 3. First deployment incident

The owner coordinates the stop decision. The technical operator is unassigned. Before creation require a named operator with verified authority, a supported restriction method and a private inventory of all environment URLs, individual deployment URLs, aliases and exposed assets. No prior deployment exists to restore.

1. In the drill the environment denies access but the direct deployment still serves the ambulance. Freeze further releases, retain the incident time and serving IDs privately and escalate to the owner. Do not rely on a rollback.
2. Only after separate authorization may the designated operator apply the verified restriction. If that fails, maintain the freeze, escalate to the owner and use the prearranged support path. Do not delete resources, switch plans or reopen traffic.
3. Recheck each URL anonymously without cookies, including deep links, draft parameters, catalog, scripts, images, notices and cached variants. Replace the example script path with all actual manifest paths. Check response content after propagation. The exercise requires 401 or 403 and no protected content. Redirects, missing checks and uncertain results remain unresolved.
4. Confirm usage and record results privately. Return to owner review even after simulated containment. Never automatically resume.

## 4. Publication decision

The synthetic candidate contains orientation and Signal Ridge with an empty practice catalog. The ordinary application build retains the local interview route. Only a newly verified isolated export is a candidate. Development UI modules remain in source behind development checks. Do not upload the workspace or a used rehearsal folder.

| Asset | Inventory reconciliation | Web | Video |
|---|---|---|---|
| Ambulance PNG | fa52d43, matching source and static blob | Pending creation record and owner permission | Pending reuse permission |
| Valley SVG | 01e3c36, matching source and static blob | Pending authorship and distribution permission | Pending reuse permission |
| App icon SVG | bdf58cf, matching source and both static copies | Confirm provenance and scope | Confirm reuse if visible |
| Notices and dependencies | Static notice matches pinned blob | Review shipped transitive obligations | Check attribution for included assets |

See [prior media evidence](M6B_HANDOFF.md). Git history identifies revisions only. Keep the recording, presentation, student routes and private clinical drafts excluded. The scanner checks selected file types, paths and markers. It cannot certify arbitrary content or clear rights. Require separate owner approval of public synthetic visibility and distribution rights before T05. Video permission is a separate submission gate.
