# Verification and Escalation Policy

Implementation, independent review, and deterministic verification are separate gates:

IMPLEMENT → REVIEW → FIX BLOCKING/HIGH → DETERMINISTIC VERIFICATION → DONE

Review classifies findings as `BLOCKING`, `HIGH`, `MEDIUM`, or `LOW`. Two meaningful review cycles are the default maximum before the orchestrator decides whether to create follow-up work, research, revise architecture, escalate, or block.

Debugging has two evidence-based attempts: root-cause investigation, then reassessment of assumptions and evidence. Uncertain external behavior goes to research or hardware validation. A genuinely difficult internal blocker may create a narrow senior-engineer escalation. GPT Sol requires a structured escalation record; GPT Astra requires documented failure of the normal path and Sol analysis, and is emergency-only.

Verification must cite machine evidence such as tests, lint, typecheck, build, static analysis, dependency audit, or CI output. Statements such as “tests should pass” are not verification.

Human gates include physical hardware interaction, credentials, code-signing secrets, paid services, production secrets, legal judgment, irreversible actions, and production deployment.
