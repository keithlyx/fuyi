---
description: Continue the highest-priority dependency-ready task through the established orchestration workflow.
agent: orchestrator
---

This command is historical. Continue the project in Codex using the workspace's built-in agents and docs/specs/build.md. Do not launch OpenCode.

Read docs/specs/build.md, tasks/xm5.json and tasks/roadmap.md first.
When the owner explicitly requests this build with proceed, record approval
as specified in the blueprint, complete independent planning review and
execute the four prototype tasks in order. With no approval and no explicit
owner instruction, stop before implementation. Only a direct owner message
or the exact owner command /continue proceed may approve this blueprint.
Never assign an archived task. Check dependency and owner evidence with
npm run check:plan before and after state changes. Apply the counterexample
and review procedure in docs/operations/agent-workflow.md.

Read `PROJECT_STATUS.md`, `PROJECT_BRIEF.md`, `tasks/roadmap.md`, all active task records, and blocked task summaries. Treat `$ARGUMENTS` as context subject to the approval rule above; repository state remains authoritative.

Choose the next dependency-ready task within approved scope. Confirm its dependencies, claim it before delegation, record owner/session and branch/worktree, and send a bounded task packet containing TASK ID, OBJECTIVE, ACCEPTANCE CRITERIA, IN SCOPE, OUT OF SCOPE, AUTHORITATIVE DOCUMENTS, DEPENDENCIES, KNOWN RISKS, EXPECTED FILES, RELEVANT SKILLS, REQUIRED VERIFICATION, and RETURN FORMAT.

Follow `DEFINE → RESEARCH → SPECIFY → PLAN → IMPLEMENT → REVIEW → VERIFY → INTEGRATE → SHIP PREPARATION`. Enforce one writer per worktree. Stop at a meaningful blocker or human gate and record it. Do not infer product requirements, bypass role boundaries, or mark work done without review and deterministic verification.
