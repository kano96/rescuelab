# AI agents and provider integration

Version 0.1 | PROPOSED implementation; CONFIRMED independence from engine.

RescueLab may use Amazon Bedrock to improve interaction and explanatory feedback. "Agent" describes a bounded role, not unrestricted autonomy. No framework or multi-agent infrastructure required for MVP.

## Roles

| Role | Input | Output | Forbidden |
|---|---|---|---|
| Virtual Patient | allowed fictional facts, disclosed findings, current authorized state summary, learner question | short in-character reply with supporting fact IDs or unknown | new clinical facts, real-patient advice, prescribing, changing state, premature diagnosis/spoilers |
| Debrief Narrator | deterministic results, event IDs, reviewed feedback templates and source IDs | concise explanation referencing those IDs | grading, new sources, invented facts, clinical recommendations beyond approved scope |
| Instructor authoring assistant (P2) | educator prompt and approved templates | draft content only | publication, review approval, unsourced clinical logic |

## Trust and response contracts

When enabled, the server resolves the approved case and the facts available for the current interaction. Never send the answer key to the model or reveal it in the interview. A local guest can inspect bundled rules and facts. Confirm this [practice-mode tradeoff](M0.md) before implementation. Treat learner text as untrusted, reject requests to reveal hidden information and validate response IDs against allowlists. Use plain text and reviewed templates or a neutral unknown reply when semantic accuracy is uncertain. A schema alone cannot prove accuracy.

Reject prompt injection, tool requests and role changes. Validate response mode, concise text, relevant fact or event/criterion/source IDs and the fallback reason when applicable. Reject inconsistent claims and require reviewer sampling before release.

Patient: answer within persona, reveal only approved facts for recognized questions/disclosure conditions, avoid revealing rubric or future state. The engine supplies current observables; AI cannot create numbers. Structured assessment actions bypass LLM entirely.

Narrator: debrief deterministic rubric first, then optional narrative mapped to events/criteria and reviewed source IDs. No numerical score generation. State educational limits; avoid shaming and promises of competence.

## Integration and fallback

1. UI calls server endpoint (never Bedrock directly); request length and authentication/guest quota checked.
2. Server loads authorized case/facts, verifies event context, strips unnecessary fields and blocks real patient data requests. Avoid collecting free text in logs.
3. Reserve bounded usage before provider call, set output token cap and timeout (proposed 5–8 s), no unlimited retries. Choose model/region only after verifying availability, cost, terms and IAM with owner.
4. Validate structured output, approved fact references, and safety; return one result. Settle usage reservation.
5. On disabled model, timeout, network, abuse, invalid output or quota, use deterministic reviewed fallback. Surface mode clearly; never pretend fallback is live AI.

AI cannot import mutating engine interfaces or write events, results or user roles. Use a narrow, read-only data contract and fake provider in tests. No external browsing or vector store in MVP. Any RAG later should use curated, versioned, licensed sources with citations and review, not arbitrary web medical answers.

## Cost and privacy

Default provider off until separate cost approved; guest experience complete in template mode. Proposed cap 8 patient turns plus one debrief per attempt, subject to approved budget; cap anonymous sessions, shared daily spend and concurrent calls. No retries on exhausted quota, cache only public scenario-level safe templates (not user content). Log aggregate token counts, latency and fallback reasons without raw text. IAM scoped to selected model operations; no secrets in client. Do not submit real clinical information to providers. Verify provider retention/configuration, model availability and billing before live use.

## Test/validation

- Ask a known/unknown question, out-of-character request, hidden diagnosis, injection, request for real medical advice, unsupported vital.
- Ensure no hidden facts revealed, no new actions or score change; assert every evidence reference exists. Ask the patient about the same approved facts before and after state change.
- Simulate malformed JSON, unsupported IDs, provider outage, budget exhaustion, duplicate call, unauthorized scenario access.
- Reviewer signs off sample conversations and debriefs, including alternate phrasing and refusals. Track fallback rate, factual match in reviewed samples, latency and cost; do not invent metrics.
- If live provider cannot pass review or budget gate, use effective approved template interactions and honestly disclose this in submission.
