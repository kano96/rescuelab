# AGENTS.md — RescueLab contributor contract

## Mission and phase

Deliver a polished, publicly reachable educational emergency simulation MVP for AWS Amplify Your Ideas. This repository starts in the documentation phase only. Do not scaffold, install dependencies, provision AWS, deploy, publish, or commit on the owner's behalf until explicitly authorized.

Read README.md and docs/*.md before proposing changes. Treat CONFIRMED / PROPOSED / OPEN as defined in README. If docs conflict, flag the issue and seek approval before changing a confirmed decision.

## Non-negotiable requirements

- Use Next.js and TypeScript and deploy the eventual app on AWS Amplify free tier.
- Install and actually use the official AWS Amplify skill in the AWS Agent Toolkit before application implementation; record redacted proof.
- The engine alone determines the simulated patient state and deterministic rubric results; AI output cannot mutate either.
- All released scenarios, transition parameters and rubrics must be versioned and approved by a qualified clinical reviewer. Drafts are internal only. No real medical records, personal patient data, actual clinical use, or unsupported efficacy claims.
- Keep the demo publicly accessible without requiring account creation. No cloud upgrades, paid services, permissions changes, external publication or secrets handling without owner authorization.
- No invented test results, approvals, usage data, evidence screenshots, citations or testimonials.

## Workflow

1. Confirm scope, acceptance criteria and dependencies for a small task.
2. Propose changes and file locations; flag clinical, security, cost and compatibility decisions.
3. After authorization, implement a vertical slice, keeping UI, engine, data adapters and AI adapters independent. Prefer boring solutions and minimal dependencies.
4. Test at the smallest layer first, then integration and browser smoke tests. Run lint, types, unit tests and build before reporting complete; run affected E2E tests.
5. Report changed files, actual test outcomes, unresolved issues and suggested commit message. Do not commit/push unless asked.
6. Update relevant documentation and decision log when approved behavior changes.

## Engineering conventions (proposed)

- Strict TypeScript; no implicit any; runtime schema validation at trust boundaries. Prefer discriminated unions and immutable event records.
- Pure engine functions, injected clock/seed, explicit state transitions, no DOM/network/LLM imports in engine.
- Isolate provider integrations behind interfaces; require server-side AI credentials; no secrets in NEXT_PUBLIC variables, URLs, logs or repository.
- Pin supported runtime and package versions after verifying Gen 3 compatibility; commit lockfile. Use accessible components and reduced motion.
- Use stable IDs, UTC timestamps, explicit scenario versions and engine versions; store units and preserve replay semantics.
- Use synthetic fixtures, fake AI adapters and network-free unit tests. No clinical thresholds or medication doses guessed by developers.
- No overengineering: avoid microservices, streaming infrastructure, 3D, multi-agent orchestration frameworks and vector stores unless validated needs emerge.

## Release gates

A feature is complete only when its acceptance criteria are met, expected failures handled, relevant tests executed, accessible states checked, and documentation accurate. A public scenario additionally needs reviewer sign-off and traceable sources. A public release needs guest journey verification, plan/usage verification, security tests, and the contest checklist completed.

## Owner checkpoints

Ask for decisions on clinical reviewer, approved scenarios, data retention, public repository/license, AWS account/region, AI model and cost cap, visual direction, and scope changes. Escalate any expected missed deadlines early. Prioritize one fully reviewed, reliable scenario over many incomplete ones.
