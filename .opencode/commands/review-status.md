---
description: Read-only summary of tasks waiting for review, changes, or deterministic verification.
agent: orchestrator
---

Read active task records and list tasks with status `REVIEW`, `CHANGES_REQUIRED`, or `VERIFICATION`. For each task, show task ID, title, owner, branch/worktree, review cycle, BLOCKING/HIGH findings, missing acceptance criteria, and missing deterministic evidence.

Do not edit source, task state, or documentation. Do not convert review findings into verification evidence. Report whether each task is ready for the next gate and identify the exact blocker when it is not.
