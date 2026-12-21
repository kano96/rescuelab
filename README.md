# RescueLab

**Train today. Save lives tomorrow.**

RescueLab is a browser-based training simulator in development for emergency medicine learners. The local ambulance orientation lets a guest interview a fictional adult, inspect the monitor and record structured observations.

Target submission: **AWS Amplify Your Ideas — #social-good — January 15, 2027.**

> **Local M6A rehearsal · 2026-12-21.** Internal English prototype. No clinical approval, cloud deployment, guest account requirement or live AI. See [owner decisions](docs/M0.md), [test evidence](docs/evidence/LOG.md) and the [submission matrix](docs/M6A_EVIDENCE.md).

## The opportunity

Students in resource-constrained emergency medical programs may have limited opportunities to repeat high-fidelity simulations. RescueLab aims to make repeatable practice accessible through a web browser, without expensive physical simulation equipment. It complements, rather than replaces, instructor-led training.

The planned clinical experience combines a reproducible patient-state simulator, a constrained interview and an evidence-linked debrief. Only the engine may determine physiology or grades.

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

## Run locally

Use Node.js 24.24.0 and npm 11.21.3. After installing dependencies from the lockfile, start the local development server.

```sh
npm ci
npm run dev
```

Open [localhost](http://127.0.0.1:3189). Choose **Try a scenario** to read the ambulance briefing, then **Start simulation**. Open **Observations** to record notes. Choose **End → View debrief** for an unscored chronology. The five-minute limit is a practice timer. The monitor has no clinical data. The clock pauses when the page is hidden. A refresh restores a compatible attempt paused, or returns to its completed debrief. To reset, pause and discard or return home from the debrief. If storage is unavailable, play continues in memory.

No environment variables, AWS credentials, database or provider setup are needed for this exercise. Fonts and illustrations are bundled locally. The browser can inspect the synthetic rules and scoring. Keep clinical drafts and private review materials outside the public repository.

## Practice and review

The orientation shows the latest scripted reply over the scene. On supported wider screens choose **Full screen**. On mobile use the bottom shortcuts to jump between sections. The progress bar tracks elapsed practice time.

In **Session debrief**, select a timeline row, use the arrow buttons or move the slider. Filter by interview, equipment, notes or session events. Each selection replays the original commands through the event number shown beside the timestamp, including earlier actions hidden by the filter. Two actions within a second can have different event numbers. Equipment labels describe the simulator only. **Try again** clears the previous attempt.

## Virtual sensor demo

In the [ambulance](http://127.0.0.1:3189/ambulance), select a channel, choose **Connect sensor**, then **Test measurement**. The equipment panel displays the same abstract geometric patterns on all five channels. Motion stops on pause and stays off with reduced motion. The four-second practice timer is an interface demonstration. No patient waveform, numerical reading, normal range or interpretation is generated.

Choose **Simulate signal loss** during a test, then **Reconnect** and restart the test. **Disconnect** cancels an active test. Each channel keeps its own connection while one test runs at a time. Review actions in the session log. Orientation 1.1 uses a separate session storage key, so older attempts will not resume in this version.

## Verification

For a clean source archive without Git history, use the sequence below with installed Chrome. A populated npm cache allows `npm ci --offline --no-audit --no-fund` instead of `npm ci`. The catalog command builds the ordinary app before testing isolated variants. Keep ports 3196 and 3197 free. The release report compares synthetic paths and inventories the lockfile offline. It does not check security advisories.

Run `npm run verify:local` for the M5A synthetic release rehearsal. It runs type checks, lint, unit tests, ordinary and isolated builds, targeted marker scans, isolated browser checks, a service restart, a local rollback and the ordinary browser suite. It stops on failure. Keep loopback ports 3196–3198 free. Stop any running student preview before rebuilding. Development stays on 3189.

The [recovery script](scripts/recovery.ts) requires the Git object for baseline `f316679`. It reconstructs only tracked app inputs under `.next/rollback-*` and uses the currently installed dependencies. It starts each version in turn on 3198 without switching branches. This checks application replacement on one machine. Hosted rollback, CDN caches and database migrations require separate checks.

Save the console results with the candidate revision, browser version and timing ranges. The performance samples flag entries above 3 s and feedback above 200 ms for review. A passing Playwright run alone does not establish representative phone performance. For a second local browser on Windows, run `$env:PW_CHANNEL="msedge"` in a separate PowerShell session and run `npm run test:e2e` against the ordinary build. Keep traces and private review materials out of Git.

For the offline M2B rehearsal, run `npm run review:demo` and open `.local-review/radio-report.json`. After a production build, run `npm run review:assets`. See the [worksheet](docs/CLINICAL_REVIEW_TEMPLATE.md#rehearse-with-abstract-data) for the limits of these checks. Keep private materials outside the repository.

```sh
npm run typecheck
npm run lint
npm test
npm run review:release
npm run test:catalog
npm run review:assets
npm run test:e2e
```

The browser suite launches the production build on loopback port 3196 and uses installed Chrome. Set `PW_CHANNEL=msedge` to select Edge. Stop any development server before testing a production build. For manual inspection after the suite, run `npm start -- -p 3189` with the development server stopped. No publishing or AWS setup is part of these scripts.

The catalog suite builds the ordinary app and an isolated copy under `.next/catalog-*`. It serves the isolated build on loopback 3196 and the replacement catalog on 3197 during tests. Run the ordinary build afterwards to clear temporary copies. The ordinary catalog stays empty. No private decisions or draft bundles belong in the guest catalog.

### Local student rehearsal

With port 3189 free, run `npm run preview:student` and open [Student sandbox](http://127.0.0.1:3189/student). Stop this preview before rebuilding or switching back to `npm run dev`. The ordinary build omits this route. The preview excludes the private interview.

1. Choose Alex, start practice and finish the synthetic orientation. Open the debrief, then Dashboard. Try again from the debrief to add another run.
2. Switch to Sam and check that Alex’s summaries are hidden. Simulate a load error and retry or continue as a guest.
3. Switch back to Alex. Delete one summary and confirm. If the response is lost, check the refreshed list. Use **Retry save** after a lost completion response to reuse the same attempt ID. **Try again** starts a new run.
4. Switching profiles or signing out hides the previous view. Returning to the same profile on this page restores undeleted summaries. Each simulated sign-in starts a 15-minute session, including practice time. Reloading or leaving discards access and requests cleanup. If cleanup fails, the local process rejects expired sessions and removes them on the next request or minute sweep. Guest checkpoints remain separate.
5. Discarding a paused attempt releases its pending slot. If that request fails, the next start retries cleanup. At the 100-attempt limit, delete a completed summary or sign out to release pending runs. Guest practice remains available if the service reaches its 100-workspace limit.

Only the isolated build exposes the loopback-only student service at `/api/student`. It replays commands in memory and keeps a minimal summary and a digest to recognize retries. Stopping the process clears all records. Anyone using the preview can choose either fictional profile. Do not enter real student information. This rehearsal does not authenticate real people.

## Implementation

- [Ambulance workspace](src/app/ambulance/Practice.tsx) and [orientation rules](src/engine/ambulance.ts) use a local fictional illustration generated with OpenAI ImageGen.
- The [engine](src/engine/engine.ts) shares lifecycle and replay with [Signal Ridge](http://127.0.0.1:3189/signal-ridge). Its [radio rules](src/engine/radio.ts) and [workspace](src/features/Workspace.tsx) remain isolated.
- The [private review worksheet template](docs/CLINICAL_REVIEW_TEMPLATE.md) explains the offline format and outstanding review steps.
- [Clock](src/lib/clock.ts) and [checkpoint storage](src/lib/session.ts) isolate browser concerns.
- [Roadmap](docs/ROADMAP.md) tracks the clinical review and separate deployment gates. Eligible promotional credits may be used with authorization. Out-of-pocket budget is USD 0.

## Educational use only

Use fictional scenarios and synthetic learner data during development and judging. RescueLab is not a medical device, patient-monitoring system, diagnostic aid, treatment recommendation tool or certification authority. It must never be used to manage real patients. Do not publish clinical claims or effectiveness claims without supporting evidence.

## Ownership and license

[RescueLab](https://github.com/kano96/rescuelab) is licensed under [MIT](LICENSE). Original vector artwork is defined in [Ridge.tsx](src/components/Ridge.tsx). [Manrope](https://github.com/googlefonts/manrope) and [IBM Plex Sans](https://github.com/IBM/plex) are bundled via Fontsource under the SIL Open Font License. [Lucide](https://lucide.dev/license) icons retain their upstream terms. See [third-party notices](public/THIRD-PARTY-NOTICES.txt).

### Private case rehearsal

With the local development server on port 3189, open [the private workshop](http://127.0.0.1:3189/ambulance?draft=2). The development endpoint reads a single absolute path from the ignored file `.local-review/case-path.txt`. Keep the case JSON and reviewer materials outside Git. Only use the preview on a trusted local machine. The browser can inspect the proposal. The ordinary production build does not enable this mode.

Select a learner profile, start, then pause or close the attempt to inspect recorded events. A refresh clears the run. The student service is separate. A profile checklist tracks actions, not the accuracy of verbal reasoning. Verify disclosure, timing and feedback with the qualified reviewer before considering release.
