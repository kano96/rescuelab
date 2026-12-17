# Architecture — RescueLab

Version 0.1 | Proposed design | 2026-12-16

## Decisions and rationale

| ID | Status | Decision |
|---|---|---|
| A01 | CONFIRMED | Next.js, TypeScript and AWS Amplify deployment on free tier |
| A02 | CONFIRMED | Deterministic engine isolated from AI, professional scenario review |
| A03 | CONFIRMED | Target Amplify Gen 3 Basic on the dedicated AWS Free Plan account. [Read-only checks](evidence/LOG.md) passed in Ohio. Deployment remains untested. |
| A04 | PROPOSED | Next.js App Router; engine runs locally in browser for guest responsiveness and on server for verified persisted attempts |
| A05 | PROPOSED | Amplify managed PostgreSQL/auth (Better Auth/PostgREST); use only needed features |
| A06 | PROPOSED | Server-only Amazon Bedrock integration, feature-flagged; no mandatory live AI for guest completion |
| A07 | CONFIRMED | M1 uses Next.js App Router, strict TypeScript, React, CSS, SVG, Lucide, local fonts, Node tests via tsx and Playwright. The browser owns a local practice session. |
| A08 | OPEN | Deployment region, clinical visibility requirements, model, auth settings and provider allocation within the USD 0 cash constraint |

The earlier concept used Cognito, DynamoDB, custom Lambda and S3. Keep additional services optional. Validate Gen 3 deployment and proposed A04–A06 integrations separately. Do not switch generations or upgrade plans without approval.

## Context and component diagram

```mermaid
flowchart TD
    U[Student / judge browser] --> W[Next.js UI on Amplify Gen 3]
    W --> E[Pure TypeScript simulation engine]
    E --> V[Monitor, event log, deterministic rubric]
    W --> API[Server API / validation]
    API --> R[Replay verification using same engine]
    API --> DB[(Amplify managed Postgres)]
    API --> A[Constrained AI adapter]
    A --> B[Optional Bedrock]
    A --> F[Reviewed fact / template fallback]
    C[Reviewed versioned scenarios] --> E
    C --> R
    C --> A
```

Arrows are logical boundaries, not required standalone services. Keep a modular monolith; use the shared pure TypeScript engine rather than two simulation implementations.

## Runtime flows

### Public guest
Download approved scenario snapshot, engine, visuals and reviewed fallback facts. Client runs the simulation in active simulated time and keeps events in session memory; optional sessionStorage is a proposed recovery mechanism, not a durable or authoritative grade. No mandatory database request per tick. End state generates deterministic local debrief. If AI is disabled or limited, responses use approved fact templates.

### Signed-in
Auth creates a session; server resolves owner identity, never trusts request userId. A submitted attempt contains scenario/version, engine version, seed and accepted events. Backend verifies schema, ordering, bounds and replays using an available compatible version before persisting canonical results. Do not present unverifiable or old engine attempts as verified. No writes on each tick. Resume and rich history are P1.

### AI call
Send narrow allowlisted context with scenario facts, simulated state summary and bounded learner message/event references. Server resolves case version, rate limit and spending allowance; adapter validates provider output, rejects unsupported claims and falls back. No AI write access to patient state, events or grade.

## Future repository layout

The [README](../README.md) links to the implemented M1 modules. M1 uses a single route with local views. The following structure includes proposed later features.

```text
AGENTS.md
README.md
docs/
  PRD.md  ARCHITECTURE.md  DESIGN_SYSTEM.md  DATA_MODEL.md
  SIMULATION_ENGINE.md  AI_AGENTS.md  ROADMAP.md  HACKATHON.md
src/
  app/                 # routes and server handlers
  components/          # reusable accessible UI
  features/            # catalog, simulation, debrief, dashboard
  engine/              # pure deterministic domain and rubric
  scenarios/           # reviewed versioned content
  agents/              # contracts, server-only providers, fallback
  lib/                 # persistence, auth, runtime schemas
tests/                 # integration, fixtures and E2E
public/                # optimized original/licensed assets
amplify.jsonc          # only after official Gen 3 setup
```

Routes proposed: /, /scenarios, /scenarios/[slug], /simulate/[slug], /debrief/[attemptId] (local guest or authenticated owner), /dashboard, /sign-in. Guard private routes; do not put sensitive data in URL. Route structure may change after prototype.

## Interfaces and trust boundaries

Validate at ingress using schemas. Version scenario, action catalog, events and reducer; deterministic outcome is replayed from accepted input, not submitted arbitrary vital values. Define bounded session length, event count, action IDs and AI text length. Server handlers check access and reject malformed/unauthorized data. Guest replay is practice only; even server replay is not anti-cheating certification. AI responses use constrained structured output; render as text, never executable HTML.

## Deployment and operations

- Installation and planning use are [recorded](evidence/LOG.md). Apply the installed Amplify skill to the first authorized application task and preserve redacted build evidence.
- Follow official [Gen 3 Next.js tutorial](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html); verify CLI/runtime and configured account, use preview then production; connect GitHub under owner authorization.
- Use Basic plan; verify allowances in the console and use the generated HTTPS domain. Keep local development and automated tests primarily local to conserve build quota.
- Separate preview/production data and secrets. Least privilege, no long-lived credentials in repository; review all IAM permissions before approval. Never put AWS keys in browser or client bundle.
- Feature flags for optional live AI and database features. Monitor public URL, build successes, request failures, latency, backend and AI usage. Redact logs; short retention where configurable. Capture rollback procedure and smoke test after deploy.
- If backend unavailable, guest simulation should still run from bundled reviewed cases; clearly label unsaved results and offline/template AI. If hosting unavailable, restore last known good release and inspect quota.

## Cost guardrails

As of 2026-12-16, official Gen 3 pricing lists Basic at USD 0/month within allowances. Its compute/build, data transfer, CDN, database and backend limits are account/plan dependent; verify before deployment. Connected Bedrock, storage and CloudWatch can be separately billed. Basic does not guarantee uninterrupted usage after allowance exhaustion.

The owner permits eligible promotional credits and authorizes USD 0 out of pocket. Check account status, remaining time, balances and service coverage before provisioning. Stop on uncertain coverage or upgrade prompts. Keep live providers disabled until separately authorized. Proposed controls follow.
- Set AWS Budgets notifications and monitor actual/forecast expenses; alerts alone are not hard caps.
- Use server-side per-session and global daily limits, request length, output token ceiling, maximum concurrency, timeouts and bounded retries. Atomic counters or equivalent shared store in server deployments; fail closed on counter errors. No unlimited anonymous model access.
- Estimate model spend: calls × (average input tokens × input price per token + average output tokens × output price per token); include retries and any fixed/other service costs. Use current model/region rates, not guesses. Document quota and maximum authorized calls.
- Set feature flag to disable provider immediately; use circuit breaker after failures/budget guard triggers. Control logs and image sizes; no custom DNS or external storage required for MVP.
- Record actual billing during test/judging; never claim $0 without checking all metered services. No automatic paid upgrade.

Official references: [Gen 3 overview](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html), [pricing and spend limits](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html), [Bedrock pricing](https://aws.amazon.com/bedrock/pricing/), [AWS Budgets](https://aws.amazon.com/aws-cost-management/aws-budgets/). Recheck on implementation day.
