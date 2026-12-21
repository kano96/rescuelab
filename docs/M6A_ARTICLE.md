# What could the learner see at the time? Building RescueLab

**Editorial draft · #social-good · 2026-12-21 · b6cd99e**

Hold for clinical review, deployment evidence, measured costs and final links. Remove this note and the editorial checklist before publication.

## The question behind the simulator

Imagine a student reviewing an ambulance exercise. The final screen says the equipment is connected. The student remembers losing the signal. Both statements can be true. To make sense of the session, the student needs to see the moment the connection failed, what information was available then and what happened next.

I started RescueLab for students of medicine, paramedicine and nursing who want another chance to work through an emergency simulation between supervised sessions. Access to equipment and instructor time can limit how often a class can repeat an exercise. My goal is to give a learner something concrete to bring back to an instructor, even if all they have for practice is a browser.

## One interrupted measurement

The local prototype opens with a guest route. Choose the ambulance orientation, read the briefing and ask the fictional adult what to call them. Then connect a virtual sensor and start an equipment test. While it runs, interrupt the signal. Reconnect and record the available observation about the monitor.

This is a deliberately small exercise. The patterns on the screen demonstrate equipment controls. They carry no patient measurements. The five-minute clock gives the exercise a boundary, and the student can pause it. Nobody receives a clinical grade for this orientation.

End the session and filter the debrief to equipment events. The original event numbers let you place each action back into the full sequence. Look at the interruption, then move forward to the reconnection. Was the observation already recorded when the signal disappeared? Try the exercise again and change the order. That question is the heart of the experience.

## Keeping the timeline honest

I built the interface with Next.js and TypeScript. A separate engine handles the rules of the exercise. It records accepted actions in order and reconstructs the session for review. Two events can happen in the same second, so a timestamp alone cannot tell us which information belongs on the screen. The event sequence gives the replay a precise stopping point.

One test checks that an observation made later in the same second stays hidden when the learner returns to an earlier event. Without that boundary, a polished debrief could quietly give the learner information they never had at the time.

For a separate test of scoring, I used a fictional radio exercise called Signal Ridge. Three scripted paths describe expected actions, elapsed time, visible signals, messages and outcomes. A local comparison tool replays each path and shows which events support the score. It flags the first discrepancy and blocks acceptance if the expected material changes. This gives me a way to test the machinery while a clinical reviewer evaluates the proposed medical content privately.

## What I learned preparing for Amplify

I installed the Amplify skill through the AWS Agent Toolkit and used its setup guidance when deciding how to structure the Next.js build. The [Amplify guide for Next.js](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started-next.html) helped me check the Node.js prerequisite before scaffolding. I moved the development environment to Node.js 24, kept the standard Next.js build command and left the hosting adapter out of the application dependencies.

The most useful change to my process was testing what someone else could reproduce. I exported the tracked files into a fresh directory and installed dependencies from a populated offline cache. That exercise exposed a subtle difference between Windows exports and the working directory. Line endings changed the file fingerprints even when the content looked identical. I pinned the line endings for the lockfile and the reference exercise so a reviewer can compare them reliably.

## What the evidence supports

On the local candidate, 34 automated tests passed and all three radio paths matched. Those results describe software behavior. I have no participant outcomes to report yet. The next usability question I want to investigate is whether students can find the interruption in the debrief without help. I also want to hear how the sequence sounds through a screen reader.

The local rehearsal used no hosted resources or live Amazon Bedrock calls. The interview follows predefined choices, and the engine controls the exercise. I have set a personal spending limit of zero dollars beyond eligible credits. Actual hosting costs and usage remain unmeasured until an authorized deployment can be checked against billing records.

Before releasing a medical scenario, I need approval for its exact content, transitions and assessment criteria. RescueLab is an educational prototype. It must never guide care for a real patient.

Explore the [RescueLab source code](https://github.com/kano96/rescuelab).

## Editorial checklist — exclude from published copy

- Replace the local hosting paragraph with verified Amplify deployment steps, plan, dates, usage units, gross charges, credits applied and net cost. Keep the budget separate.
- Update review scope, approved version, actual pilot counts and limitations. Keep reviewer documents private.
- Recheck [source repository](https://github.com/kano96/rescuelab) anonymously. Add direct public app and video links after verification. Check the final word count and category.
