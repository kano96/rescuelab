# RescueLab releases

[The v0.1.0 tag](https://github.com/kano96/rescuelab/releases/tag/v0.1.0) points to dccb229, the Git source of the initial synthetic ZIP. The tag identifies the source revision. It does not archive the deployed build or issue a new deployment.

## Manual production release

1. Review changes on main. Compare the [input inventory](../scripts/preview-inventory.json) against the intended files and Git blob IDs, including the configuration and exclusions. For a changed input, pin the reviewed source revision and update only the expected entries. Inspect the actual content. Never accept an inventory update just because the checks failed.
2. [RescueLab Amplify](https://github.com/kano96/rescuelab/actions/workflows/amplify.yml) verifies relevant main pushes. A manual run defaults to checks only. For production use **Run workflow**, select **main**, check **Request deployment** and run. Verify the revision and results. Ordinary pushes and tags cannot deploy.
3. Before approving, check Free Plan, Basic, disabled overages, allowance headroom, log coverage and content rights. Decline if uncertain. In **Review deployments**, choose **production** and approve only the reviewed SHA. The designated owner can approve their own run as the sole maintainer. Do not bypass protection. The job rejects a superseded main revision.
4. Confirm Amplify's serving revision and guest access. Check debrief and retry, denied private paths and usage again after reporting catches up. A failed smoke check after deployment requires investigation. It does not roll back automatically. Record the deployment and only then tag its actual source. Rebuilding an old revision may resolve new dependencies.

## Boundaries

Only standard Ubuntu runners on this public repository are intended. No scheduled deployments, paid runners, GitHub build artifacts or persistent AWS keys. Checks build an isolated copy with no AWS role. A new clean export of the same revision is sent to Amplify after approval. Amplify rebuilds it. This does not guarantee byte-identical output.

The production environment is restricted to main and requires kano96. GitHub OIDC uses the repository's immutable subject prefix with the exact production environment and STS audience. The role ARN is held in the environment secret AWS_DEPLOY_ROLE_ARN. The role can inspect the named app and production environment, create and read production deployments and transfer source in Ohio. The two transfer operations lack app-specific resource support. No role management, app creation, backend provisioning workflow or automatic Git integration is configured here. Review changes to all workflows and deployment protections as sensitive.

[Student accounts](DATA_MODEL.md#student-accounts) require a separate backend change. The current export gate deliberately rejects any backend block.
