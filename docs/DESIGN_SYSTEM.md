# Design System — RescueLab

Version 0.3 | The ambulance simulation opens in light mode. Its toolbar switches between light and dark during practice without changing the clock, observations or event log. Each new attempt or page reload defaults to light. The landing, briefing and debrief stay light. Signal Ridge retains its M1 styling.

## Product feel

The local equipment demo pairs connection labels with controls and a test grid. The same uncalibrated geometric waves apply to every channel. Show the demo label, unavailable readings and the absence of patient data throughout. Only the test timer drives motion. Reduced motion retains the static pattern, countdown and progress indicator. The timer duration has no physiological meaning.

A calm, high-fidelity training workspace: immersive, clinically credible, clear rather than sensational. The product should feel like an educational simulation, not a real medical device. Distinct original identity, no imitation of proprietary monitor interfaces or game assets.

Tagline: **Train today. Save lives tomorrow.** Use only necessary interface copy, not decorative badges or repeated headings. Present the education-only notice consistently.

## Visual foundations

| Token | Proposed value | Usage |
|---|---|---|
| Ink | #0F172A | Body and headings on light surfaces |
| Canvas | #F8FAFC | Landing and dashboard |
| Surface | #FFFFFF | Cards, briefing and debrief |
| Lab canvas | #0B1722 | Simulation view (dark theme) |
| Lab panel | #142535 | Simulator panels |
| Lab text | #F1F5F9 | Text on dark panels |
| Muted dark | #A9BAC8 | Secondary simulation text |
| Brand | #0F766E | Main actions on light surfaces |
| Brand light | #5EEAD4 | Accents on dark surface |
| Alert | #FBBF24 | Caution on dark |
| Critical | #FCA5A5 | Critical state on dark |
| Monitor green | #4ADE80 | Fictional waveform and HR |
| Monitor cyan | #67E8F9 | Fictional SpO2 |
| Monitor neutral | #E2E8F0 | Other display values |

Check actual contrast for all text/background states; do not use color alone for alerts or status. Fonts: Geist or comparable system sans for UI, mono/tabular numerals for monitoring. Type scale: 14–16 px default, 20–24 headings, 32–48 hero/large values; responsive. Spacing: 4 px base; 8/12/16/24/32/48 scale. Cards radius 12; controls 8; prominent focus ring; touch targets at least 44 px where practicable. Use original icon treatment (e.g. open-source Lucide, confirm license).

## Screens

| Route | Main content | Primary action |
|---|---|---|
| Landing | Real problem, concise visual training preview, education-only scope | Try a scenario |
| Catalog | Scenario cards, category, difficulty, duration, review status/version | Open briefing |
| Briefing | Fictional scene, learning objectives, available resources | Start simulation |
| Simulate | Patient scene, monitor, interview, action drawer, event log and time | Assess / act |
| Debrief | Outcome, rubric, timeline, improvements, sources and retry | Retry scenario |
| Dashboard | Progress, attempt summaries, recommended cases | Continue practicing |
| Sign-in | Simple authentication form, clear guest alternative | Sign in |

## Simulation layout

Desktop (concept; not fixed pixel sizes):

```text
+-----------------------------------------------------------+
| RescueLab / Case title   SIMULATION ONLY  Time  Pause End |
+--------------------------+------------------+-------------+
| Patient / scene          | Live monitor     | Actions     |
|                          | large values     | Assess      |
| Context / findings       | schematic traces | Monitor    |
|                          | status + units   | Intervene   |
+--------------------------+------------------+-------------+
| Interview (patient)      | Event timeline / action receipt|
+-----------------------------------------------------------+
```

Mobile: single-column, sticky time/pause, vital cards and scene first; action/interview/timeline accessible as labeled tabs or accordions. No horizontal scrolling needed. Ensure logical DOM and keyboard order. Keep critical feedback and undo/recovery state visible, not behind a tab.

For the waveform, display only illustrative animation consistent with the reviewed engine state. No diagnosis from decorative traces. Explicitly label simulated monitor. Respect reduced motion and freeze visuals when paused. Use text plus icon for improving/deteriorating/unknown; never use flashing effects. An unavailable value reads "Not measured" rather than zero.

## Component inventory

- AppShell / SimulationShell, ScenarioCard, BriefingPanel, PatientScene, VitalsPanel, VitalValue, StatusIndicator, SimulationClock, ActionPalette, ActionConfirm, ConversationPanel, EventTimeline, RubricBreakdown, SourceList, EmptyState, ErrorBanner, LoadingSkeleton, guest/auth controls.
- Action receipt: accepted/rejected/pending, reason and timestamp; only accepted events alter engine state.
- AI mode indicator: Live patient conversation / Offline scripted responses; never disguise template mode.
- End/restart confirmation prevents accidental attempt loss; distinguish pause from termination.

## Assets and motion

Use original or licensed fictional patient imagery and neutral ambulance/clinical context, no identifiable real patients, stock watermarks, gore or branded device replicas. Optimize local images; record source/license/creation provenance in a future asset manifest. Provide meaningful alt text. Prefer subtle transitions of 150–250 ms and no mandatory animation; visual waveform is optional if accessible static traces are sufficient.

## Debrief hierarchy

M3A local practice is unscored. The patient scene repeats the latest scripted reply or the selected draft question. Keep literature notes separate from patient speech. The desktop workspace pairs the scene with the interview and places equipment above its log. Mobile shortcuts move focus to each section. Full screen is optional on supported wider displays.

The ambulance debrief groups events by interview, equipment, notes and session. The slider steps through visible events in the current filter. The event number is the original sequence number, including any earlier hidden clock commands. Reconstruct the state through that command before showing equipment and notes. Do not display future observations. Use source labels for private draft material.

Keep a single timeline event in the tab order. Arrow Up and Down move selection, Home and End select the first and last visible events, and Tab leaves the list. Keep focus on unavailable step buttons when a boundary is reached. Announce meaningful equipment events through one status region. Avoid announcing countdown changes. After a simulated loss, move focus to Reconnect.

First show case-completion status and deterministic rubric, then a time-ordered evidence path with select relevant state snapshots; then missed objectives, actionable learning notes and references. Keep uncertainty explicit. Never label learner as clinically competent based on an attempt.

## Quality checklist

Test 360 px mobile, tablet and desktop; keyboard, screen reader announcements for meaningful changes (not each tick), contrast, zoom, reduced motion, loading/empty/error states, no AI, no backend, slow network, unknown measurements and long translated strings. Initial UI English; keep strings localization-ready. Spanish support is a proposed follow-up.
