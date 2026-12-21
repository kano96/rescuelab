# Submission evidence matrix

Local review on 2026-12-21 against [the project playbook](HACKATHON.md#release-checklist). The clean rehearsal used [b6cd99e](https://github.com/kano96/rescuelab/commit/b6cd99ea90726e320e05d1fd122461ae5b274a11). [abfb8c0](https://github.com/kano96/rescuelab/commit/abfb8c09eb58f3e67bcd8de0d462796d29fd1464) records the drafts and [local exit review](evidence/LOG.md#m6a-exit-and-m6b-readiness) tracks outstanding evidence. This matrix uses the terms recorded on Dec 17. Recheck the current rules before submission.

**Recorded** means evidence exists for the stated scope. **Partial** identifies missing evidence. **Open** requires later action. Keep personal confirmations, clinical files, billing details and unredacted captures private.

| Requirement | Status | Evidence and remaining work |
|---|---|---|
| Eligibility and entry | Partial | [Owner decisions](M0.md) and [eligibility](HACKATHON.md#competition-requirements-and-evidence). Individual entry from Ecuador. Privately confirm age, exclusions, profile, registration and single entry. |
| Category | Recorded | [Playbook](HACKATHON.md). Use #social-good as the single category. |
| Originality, license and rights | Partial | [MIT](../LICENSE) and rights review below. Confirm original work, publication history and distribution rights. |
| Amplify skill | Recorded locally | [Installation hash](evidence/LOG.md#installation-evidence) and [M1 build decision](evidence/LOG.md#2026-12-17--m1-local-signal-ridge-build) at [bdf58cf](https://github.com/kano96/rescuelab/commit/bdf58cf). Preserve redacted proof and separately document eventual hosting. |
| Repository and setup | Partial | [README](../README.md#verification) and [clean export](evidence/LOG.md#m6a-local-rehearsal). Confirm anonymous access and final revision before submission. |
| Scenario safety | Open | [Review template](CLINICAL_REVIEW_TEMPLATE.md). Obtain exact version approval, verify replay and confirm fictional data. No medical material in these drafts. |
| Accessibility and pilot | Partial | [Local checklist](M5B_CHECKLIST.md). Record device, speech and consented observations separately. |
| Hosting, usage and costs | Open | [Account preflight](evidence/LOG.md#verified-console-observations-and-spending-decision) is historical. Obtain authorization before checking live plan, quotas, credits, usage and charges. |
| Resilience and access | Partial | Local guest fallback and isolated student tests only. Verify hosted errors, quota exhaustion, recovery, session isolation and full anonymous journey including automated access. |
| Video | Partial | [Script and shots](M6A_VIDEO.md). Verify spoken disclosure, prefix, duration, rights, hosting and public playback after recording. |
| Article | Partial | [English draft](M6A_ARTICLE.md). Replace pending facts, verify 500+ words, category and direct links to app, repository and video before publishing. |
| Submission | Open | Recheck every field and link, record submitted SHA and receipt privately after authorization. Internal target Jan 14. |
| Judging availability | Open | Assign access checks for Jan 16–Feb 12 Pacific time, preserve incident evidence and follow permitted change windows. No monitoring scheduled. |

The [M6B handoff](M6B_HANDOFF.md) tracks outstanding fields and source records. The private captioned rehearsal does not satisfy the public video requirement.

## Rights review

Checked the six direct runtime package manifests and [bundled notices](../public/THIRD-PARTY-NOTICES.txt). This review excludes transitive dependency clearance.

| Material | Evidence | Action |
|---|---|---|
| Next.js 16.5.3, React and React DOM 19.3.1 | MIT package metadata | Retain upstream notices in distributed copies and verify the final bundle. |
| Lucide React 1.94.0 | ISC and bundled Feather attribution | Preserve both notices. |
| Manrope 5.3.2 and IBM Plex Sans 5.3.1 via Fontsource | OFL-1.1 and bundled notices | Preserve both font licenses. |
| [Ridge vector](../src/components/Ridge.tsx) | README identifies original artwork | Retain source attribution. |
| [Ambulance](../public/ambulance.png) and [valley](../public/valley.svg) | Git history at fa52d43 and 01e3c36 respectively | Record provenance and permission for distribution and video reuse. Commit history alone cannot establish rights. |
| Recording and narration | No recording yet | Use authorized footage, original narration and cleared media. Review captions for private material. |
