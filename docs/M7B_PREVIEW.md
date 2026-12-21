# M7B preparation for an Ohio preview

**Local rehearsal only. Hold all cloud writes.** No IAM grant, hosted application, production target, Git integration or automatic deployment is approved. The provisional name is `rescuelab`. An empty regional app list does not reserve it. Check availability and ownership again before any future creation.

## Source and build boundary

Use [Gen 3](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) with the [local configuration](../amplify.jsonc). The deploy build invokes the Next.js adapter pinned to 1.1.0. The package build remains `next build`. The adapter produces `.amplify`, including its deployment manifest. No backend block is present. Even an empty backend object can request provisioning. No application credentials, user database, AI calls or custom domain are required for the synthetic guest journey.

1. From the repository root run `node scripts/preview-source.mjs`. It uses Git blobs at HEAD and a checked local config, requires unchanged application inputs and applies the [source exclusions](../.amplifyignore) using Git pattern semantics. It writes a new temporary directory and prints its location. Review the revision, paths and contents independently. Git matching is a local approximation of the CLI packager.
2. Use a disposable copy for install and adapter tests. With a populated lock cache run `npm ci --offline --no-audit --no-fund`. Run the adapter command in the config only in an isolated build environment without AWS credentials. Inspect manifest paths, browser assets and server handlers. Verify the ordinary guest route, empty catalog and absence of student and private API routes. A successful package does not prove hosted compatibility.
3. Never submit the development folder or the used build directory. For a separately approved release regenerate a clean export from the reviewed commit, verify exact config, dependency versions and notices, and exclude all nonessential inputs. The CLI can send uncommitted files. Do not follow symlinks. Review any changed adapter version or dependency tree. No secrets belong in this configuration.

From the project root run `node scripts/check-preview.mjs <temporary-directory>` against the adapter output. It checks the runtime, route allowlist, empty catalog, notices and selected offline markers. It does not scan arbitrary secrets or validate all third-party code. The preview excludes the local interview API completely. Development still needs its UI modules, which remain guarded in the ordinary production build.

## Proposed IAM scope for review

Keep the developer's current read-only access unchanged. The existing regional ListApps permission and local OAuth permissions do not grant deployment. Review each phase independently against the [Gen 3 action and resource table](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amplifygen3.html). This is a candidate permission design, not a validated policy. Use the verified project account only. Require temporary credentials, MFA and `aws:RequestedRegion = us-east-2` for regional actions.

Use `arn:aws:amplifygen3:us-east-2:ACCOUNT:app/rescuelab` as the app scope, append `/environment/preview` for the environment and `/deployment/*` to that environment for deployment reads. All actions below use the amplifygen3 prefix unless stated otherwise.

| Separate authorization | Candidate actions | Resource boundary |
|---|---|---|
| Inspect a known app | GetApp, ListEnvironments | Named app |
| Inspect a preview | GetEnvironment, ListDeploymentsForEnvironment, GetDeployment | Preview environment for the first two and its deployments for the last |
| One-time bootstrap | CreateApp, CreateEnvironment | Named app and preview environment respectively. Review automatic defaults before granting either. |
| Source transfer | CreateSourceUpload, GetSourceUpload if needed | These operations have no resource ARN in the table. Require separate risk acceptance of regional wildcard scope and short-lived access. |
| Send a build | CreateDeployment | Preview environment only |
| Change traffic or recover | Review UpdateEnvironment and the exact CLI workflow separately | Preview only. No standing permission to change traffic. |

Before granting anything, verify required API calls, roles and environment defaults for the chosen workflow. Simulate positive and negative cases including production, another app, another region and a foreign role. If a role is required, preapprove one specific role separately and constrain iam:PassRole to its ARN and verified destination service. Do not grant role creation, policy attachment, broad IAM, deletion, billing writes, plan changes or blanket service access. Stop on missing permissions and review the exact denial. Never use a deployment as a permission test.

## Financial stop conditions

The owner permits eligible credits and USD 0 out of pocket. Recheck the [account plan](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html), remaining time and eligible balance, current bill and [Amplify usage](https://console.aws.amazon.com/amplifygen3/plan/usage) immediately before a future approved operation. Keep Free Plan and Basic. Avoid automatic upgrade triggers including AWS Organizations. A credit expiry date does not extend account access.

The [Basic plan](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) shares allowances across the account. Builds and Next.js server execution draw on compute. Pages, images and downloads consume requests and transfer. Exhaustion can interrupt service. No paid overage is available on Basic. Check separately billed CloudWatch Logs including runtime and access logging, retention and existing usage. Avoid Logs Insights, chargeable Cost Explorer API requests, Route 53, domains, additional WAF features, VPC infrastructure, external integrations and Bedrock. Recheck service eligibility, automatic resources and any tax exposure. If coverage or remaining capacity is uncertain, do not proceed. No spend estimate here represents observed hosting cost.

## Recovery procedure for a future authorized preview

1. Record the serving deployment ID, source revision, configuration, environment and known-good test results privately. On the first deployment there is no previous version. Agree on containment before creation. Do not assume an unpromoted deployment URL is private.
2. If a problem appears, stop further releases. Verify which deployment is active. Check whether the prior successful build is still available and safe, including its old secrets and environment settings. A rollback cannot undo a secret disclosure or database changes.
3. With separate owner approval only, use the preview rollback guarded by the current bad ID when the most recent older successful build is the intended target. Otherwise promote the explicitly verified good ID in the same preview. A guard mismatch can return success with RolledBack false. Never repeat blindly.
4. Verify the actual serving ID after propagation, then repeat anonymous entry, sensor interruption, debrief, retry, empty catalog, private route denial and usage checks. With no safe target, seek a separately authorized containment or forward fix. Never switch to production or delete resources as a fallback.

The [local recovery test](../scripts/recovery.ts) exercises replacement on loopback with installed dependencies. It cannot demonstrate CDN behavior, hosted recovery, IAM or cost coverage.

## M7C offline rehearsal

Run `node --test tests/preview.test.mjs` separately from npm test. Run `node scripts/preview-controls.mjs --drafts` to inspect the four separate templates. **Policy was NOT validated — manual review required before attachment**. Keep ACCOUNT unresolved. The local matcher only tests the specified grants. It cannot evaluate actual IAM permissions, service dependencies, MFA context or other policies. The transfer wildcard cannot restrict an upload to the preview app. Keep it withheld. Require separate review of that exception, effective permissions and Access Analyzer validation before considering any grant.

Run `node scripts/preview-controls.mjs` without input to see the default hold (exit 1). For a tabletop exercise pipe a JSON object with financial and checks fields to the same command with `--stdin`. See [the control definitions](../scripts/preview-controls.mjs) and [synthetic examples](../tests/preview.test.mjs). Keep real evidence private. Use an ISO UTC checkedAt with milliseconds. The local freshness limit of 15 minutes is a proposed precaution. Recheck immediately before any authorized operation. Leave unsupported fields absent. Verify the bill and worst-case exposure independently, including requests, transfer, compute, logging, automatic resources and taxes. Never infer coverage from credits alone. Exit 0 only indicates complete declarations. The hold remains. This tool neither enforces a cloud budget nor intercepts deployment commands.

The [reviewed inventory](../scripts/preview-inventory.json) pins Git blob IDs for 40 exported files plus the exclusion file at 7f905e2. The exporter now writes committed configuration using Git line endings. Review any inventory change independently before replacing the baseline. Rebuild and retest the adapter from a new clean export before release. Do not reuse a mutated test folder.

For the first preview assume the URL can be public. Before creation agree on who can restrict access and verify the exact method and permissions. Without a known safe containment method, stop. In the exercise fail visibility, guest retry, catalog, private route and usage checks individually. Freeze releases, preserve serving ID and evidence privately, escalate to the owner and request explicit authorization for containment. Verify restricted access and usage again after any future intervention. There is no prior deployment to restore. Record the hosted HTTPS journey separately under T05.
