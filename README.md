# RescueLab

**Train today. Save lives tomorrow.**

RescueLab is a browser-based emergency medicine training simulator. Learners assess a fictional patient, monitor changing vital signs, choose interventions, and review an evidence-linked debrief of their decisions in a safe educational environment.

Target submission: **AWS Amplify Your Ideas — #social-good — January 15, 2027.**

> Status: documentation-only starter, version 0.1 (2026-12-16). No application, clinical models, AWS resources, account configuration, or deployment have been created. All clinical content requires qualified review before publication.

## The opportunity

Students in resource-constrained emergency medical programs may have limited opportunities to repeat high-fidelity simulations. RescueLab aims to make repeatable practice accessible through a web browser, without expensive physical simulation equipment. It complements, rather than replaces, instructor-led training.

The differentiator is a visible, reproducible patient-state simulator coupled to a constrained conversational AI patient and an evidence-based educational debrief. The AI does not authoritatively determine patient physiology or grades.

## Documentation map

| Document | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Operating instructions for Codex and contributors |
| [Product requirements](docs/PRD.md) | Users, scope, journeys, acceptance criteria |
| [Architecture](docs/ARCHITECTURE.md) | System boundaries, AWS, security and cost controls |
| [Design system](docs/DESIGN_SYSTEM.md) | Visual identity, responsive simulation workspace |
| [Data model](docs/DATA_MODEL.md) | Proposed entities, relationships and access |
| [Simulation engine](docs/SIMULATION_ENGINE.md) | Reproducible state transitions and validation |
| [AI agents](docs/AI_AGENTS.md) | Patient and debrief contracts, fallbacks |
| [Roadmap](docs/ROADMAP.md) | Milestones, dependencies and cut lines |
| [Hackathon](docs/HACKATHON.md) | Rules, source links, evidence and submission checklist |

## Decision status convention

- **CONFIRMED:** supplied contest requirement or agreed project direction.
- **PROPOSED:** initial design choice; review and revise with project owner.
- **OPEN:** unresolved question or prerequisite; do not treat as completed.

## Intended technology

Confirmed: Next.js, TypeScript, AWS Amplify, deterministic simulation separate from AI, clinical review, cost controls.
Proposed: Amplify Gen 3 Basic, App Router, Tailwind CSS, shadcn/ui, Zustand, Vitest, Playwright, and an optional Amazon Bedrock server-side integration. See architecture for rationale and alternatives.

## Start here (documentation phase)

1. Create an empty GitHub repository named `rescuelab` (the owner chooses visibility and license).
2. Extract this archive at the repository root; ensure AGENTS.md and README.md sit at the root.
3. Commit the documentation as the baseline, e.g. `docs: establish RescueLab product and architecture baseline`.
4. Open the repository in Codex and instruct it to read AGENTS.md and every document in docs/.
5. Confirm contest eligibility and official terms; install the AWS Agent Toolkit and Amplify skill using current official instructions; capture sanitized evidence.
6. Approve the MVP cut line, design direction, clinical reviewer and cloud budget. Only then approve scaffolding and the first vertical slice.

Suggested initial Codex prompt:

> Read AGENTS.md and all docs. Do not implement or deploy yet. Report contradictions, technical risks, clinical and cost gates, and the exact smallest vertical slice you recommend. Propose a step-by-step implementation plan using the new AWS Amplify Gen 3 Basic plan. Wait for my approval before changing code or creating cloud resources.

## Future local setup

After approval, record the pinned runtime and package manager versions, installation command, environment variable names (never values), local database steps, development/test/build commands, deployment procedure, and reset procedure here. Do not claim these commands work until tested. No code exists in this starter.

## Educational use only

Use fictional scenarios and synthetic learner data during development and judging. RescueLab is not a medical device, patient-monitoring system, diagnostic aid, treatment recommendation tool or certification authority. It must never be used to manage real patients. Do not publish clinical claims or effectiveness claims without supporting evidence.

## Ownership and license

Project owner: Kevin Torres (proposed repository owner; confirm account/organization).
License: OPEN. Select before public submission and verify rights to all assets and dependencies.
