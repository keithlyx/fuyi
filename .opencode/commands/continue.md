---
description: Continue the highest-priority dependency-ready task through the established orchestration workflow.
agent: orchestrator
---

First inspect tasks/xm5.json and tasks/roadmap.md. With null approval, report
the review decision needed and stop before any product or hardware work.
Never assign an archived task. Check dependency and owner evidence with
npm run check:plan before and after state changes. Apply the counterexample
and review procedure in docs/operations/agent-workflow.md.

Read `PROJECT_STATUS.md`, `PROJECT_BRIEF.md`, `tasks/roadmap.md`, all active task records, and blocked task summaries. Use `$ARGUMENTS` only as additional context; repository state remains authoritative.

Choose the highest-priority dependency-ready task. Confirm its dependencies, claim it before delegation, record owner/session and branch/worktree, and send a bounded task packet containing TASK ID, OBJECTIVE, ACCEPTANCE CRITERIA, IN SCOPE, OUT OF SCOPE, AUTHORITATIVE DOCUMENTS, DEPENDENCIES, KNOWN RISKS, EXPECTED FILES, RELEVANT SKILLS, REQUIRED VERIFICATION, and RETURN FORMAT.

Follow `DEFINE → RESEARCH → SPECIFY → PLAN → IMPLEMENT → REVIEW → VERIFY → INTEGRATE → SHIP PREPARATION`. Enforce one writer per worktree. Stop at a meaningful blocker or human gate and record it. Do not infer product requirements, bypass role boundaries, or mark work done without review and deterministic verification.
