# M7D preview readiness

**HOLD · 2026-12-21 · 1a0e423**. Approved scope was local rehearsal and read-only account checks. [Evidence](evidence/LOG.md#m7d-readiness-review). No release or IAM change is authorized.

## 1. Candidate

The clean synthetic source and local Next.js journey passed. Keep the reviewed [inventory](../scripts/preview-inventory.json) and regenerate before transfer. The adapter output was inspected locally. Hosting, edge routing and the exact cloud build remain untested. Keep clinical drafts, recording and presentation excluded. Resolve [asset rights](M6B_HANDOFF.md) before public access.

## 2. Authority

The developer profile matched STS and could list Ohio apps. No app appeared, so there is no existing preview or rollback target. The name is unreserved. IAM showed MFA enabled and one inline policy. Session MFA context and full effective permissions remain unverified. The [drafts](../scripts/preview-controls.mjs) remain unapplied. Policy was NOT validated — manual review required before attachment.

| Step | Action scope from the [AWS reference](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amplifygen3.html) | Decision |
|---|---|---|
| Inventory | ListApps in Ohio | Observed read only |
| Inspect | GetApp and ListEnvironments on app, GetEnvironment and ListDeploymentsForEnvironment on preview, GetDeployment on its deployments | Draft only |
| Bootstrap | CreateApp on app, CreateEnvironment on preview | Hold pending review of defaults and generated resources |
| Transfer | CreateSourceUpload and GetSourceUpload have no app resource scope | Separate wildcard exception withheld |
| Build | CreateDeployment on preview | Withheld. Confirm role dependencies and exact client calls before grants |
| Contain | GetAccessControl and EnableAccessControl on preview | Missing from drafts. Verify provider setup, Basic compatibility and operator authority separately |
| Recover | UpdateEnvironment on preview | No prior version. Keep traffic changes and PassRole withheld |

The owner must identify an authorized operator before creation. Confirm how to restrict every preview URL, including direct deployment URLs, and how to verify anonymous denial. If exposure occurs, freeze further releases, record serving IDs privately and escalate to the owner for separately authorized restriction. Verify denial and usage afterwards. Stopping builds alone leaves published content accessible.

## 3. Financial review

The read-only financial review is recorded in a private worksheet excluded from Git. Before any trial, verify the [Free account plan](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html) and [Amplify Basic](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) limits. Avoid automatic plan upgrades. Free access can end on credit exhaustion. CloudWatch Logs requires separate coverage review.

The [offline checklist](M7B_PREVIEW.md#m7c-offline-rehearsal) returned 1. Eight declarations remain open. Define a trial window and traffic envelope, confirm credit eligibility, shared capacity, compute and logs, inventory automatic resources, review tax exposure and establish the personal cost bound. Recheck immediately before any approved operation. Current figures cannot authorize future spending.

## 4. Decision sequence

1. Close rights, visibility, containment and financial gaps. Review exact actions and validate drafts with Access Analyzer separately from effective permission testing.
2. Require explicit owner approval for any IAM change and separately for any hosted trial. Allow only synthetic content.
3. After an authorized deployment, verify anonymous HTTPS access, retry, empty catalog, private route denial and actual usage. Keep hosted results separate from local test results. T05 stays open and the December 24 checkpoint remains at risk.
