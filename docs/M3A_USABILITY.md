# M3A local usability rehearsal

Prepared protocol. No participants or outcomes are claimed. Use the synthetic orientation only. Keep the draft selector and private material out of participant sessions. Obtain authorization before recruiting and consent before starting. Use a clean session for each adult. Do not collect names, recordings, medical histories or patient information.

## Opening

“We are testing the interface. You may stop at any point. Please use only the fictional exercise and tell us what you expect each control to do. May I record anonymous task times and usability issues?”

## Tasks

1. Start the ambulance exercise. Find out what the fictional patient prefers to be called. Explain what changed in the scene.
2. Connect a virtual sensor, try its test control and interrupt its signal. Describe what the equipment can tell you. Check for confusion between a test pattern and a patient reading.
3. Record a permitted observation. Pause, reload the page and continue. Identify what was retained.
4. End the exercise. Find the moment the sensor connected. Compare the equipment and notes at that moment with the final event. Find the original event number after filtering.
5. Retry and identify what reset. Ask which control or label was hardest to understand.

## Blank observation sheet

Record one row per task in private notes. Time from the end of the prompt to completion or stopping. Record assistance separately. Do not treat performance as clinical competence.

| Anonymous session | Device and input | Task | Completed independently / assisted / stopped | Seconds | Confusion or accessibility barrier |
|---|---|---|---|---|---|
| | | 1. Orientation | | | |
| | | 2. Sensor interruption | | | |
| | | 3. Resume | | | |
| | | 4. Review and filter | | | |
| | | 5. Retry | | | |

Copy this sheet to private storage for each session. Confirm consent before filling it in. Use a random session code without a lookup table. Leave unattempted tasks blank. Keep the repository template empty.

Report counts, denominators, limitations and recurring issues. Keep browser automation measurements separate from participant results.

## Accessibility verification on a configured workstation

Use the synthetic orientation. Record browser, operating system, assistive technology and versions. Test speech separately from the automated keyboard run.

1. Verify that the briefing, practice and review headings announce after navigation. Open and dismiss the scene dialog. Confirm that focus returns to its trigger.
2. Ask a question, start an equipment test and simulate signal loss. Listen for a single meaningful announcement per action without a spoken countdown. Check that the reconnect control has focus.
3. Restore a paused attempt and open the debrief. Filter by equipment. Use Up, Down, Home and End on the timeline. Confirm that each selection exposes its time, original event number and message. Use Tab to leave the list regardless of its length.
4. Reach the first and last event using the step buttons and slider. Check that unavailable actions are announced, focus is retained and retry starts a fresh attempt.

Record omissions, repetitions and blockers. A passing browser role assertion alone cannot confirm speech output.

## Performance follow-up

Use a separate technical sheet per revision and device. Record physical or emulated device, OS, browser version, input, speech software and version, network and cache state. For each accessibility step above note focus destination, spoken output, missing or repeated announcements and any blocker. Mark untested speech UNVERIFIED.

| Warm run | Entry (ms) | Feedback (ms) | Interruption or failure |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |

Run the synthetic orientation on a representative mid-range device with the intended browser and network. Record hardware, connection, cache state and repeated entry and feedback timings. Compare with the 3 s and 200 ms targets. Keep actual device results separate from desktop viewport emulation and from pilot task times.
