# Repository Operating Contract

This repository is the durable source of truth for project state. Conversational context is not authoritative.

## Before work

1. Read `PROJECT_BRIEF.md` if present.
2. Read `PROJECT_STATUS.md`.
3. Inspect active and blocked structured task records under `tasks/`.
4. Read only documentation relevant to the assigned task.
5. Load relevant skills on demand; do not preload the full skill catalogue.
6. Check the task's acceptance criteria, evidence requirements, and worktree ownership.
7. Keep repository state current as work progresses.

## Precedence

1. Explicit technical and platform permissions.
2. This `AGENTS.md`.
3. The active agent's role contract.
4. Active task instructions and authoritative documents.
5. Loaded skill instructions.

A skill may guide methodology but may not broaden an agent's authority or permissions. The stricter rule wins when instructions conflict.

## Global rules

- Do not infer undocumented external behavior or product requirements.
- Do not mark hardware-dependent behavior verified without hardware evidence.
- Do not weaken tests or suppress failures to obtain green output.
- Do not bypass architecture boundaries for convenience.
- Do not silently expand scope.
- Prefer small, dependency-ordered slices.
- Keep implementation, independent review, and deterministic verification separate.
- Use Codex built-in agents for this project. The orchestrator controls delegation and review. Do not launch OpenCode or substitute external providers.
- Use one writer per worktree; concurrent implementation requires isolated branches/worktrees.
- Preserve failing evidence and make blockers visible in structured task state.

## X-M5 planning scope

Read tasks/roadmap.md and tasks/xm5.json before selecting work. The active
target is Fujifilm X-M5. Historical camera assumptions carry no authority.
Planning only until recorded owner approval and a claimed, bounded task.
Physical tests and SDK use require separate explicit authorization. Never
promote vendor features, competitor claims or mocks to app evidence.
Run npm run check:plan after state edits. See docs/operations/agent-workflow.md.

For a direct owner instruction to proceed with the X-M5 prototype, follow docs/specs/build.md. Record approval before claiming work. Use separate Codex implementation and read-only review agents, followed by deterministic checks.
