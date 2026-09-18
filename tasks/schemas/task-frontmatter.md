# Task Frontmatter Schema

Every structured task record starts with YAML frontmatter containing these fields:

```yaml
id: TASK-000
title: Short task title
milestone: DEFINE
status: TODO
priority: P1
owner: orchestrator
branch: null
worktree: null
owner_session: null
dependencies: []
objective: One concrete objective
acceptance_criteria:
  - Observable criterion
in_scope:
  - Explicit included work
out_of_scope:
  - Explicit excluded work
authoritative_documents:
  - path/to/document.md
risks:
  - Known risk or none
verification_requirements:
  - Exact command or evidence requirement
hardware_validation_requirement: NOT_REQUIRED
review_status: NOT_STARTED
verification_status: NOT_STARTED
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
```

Use the exact state vocabulary in `tasks/roadmap.md`. Keep acceptance criteria observable and keep the task bounded. Use `null` when a branch or worktree is not yet assigned; do not invent values.
