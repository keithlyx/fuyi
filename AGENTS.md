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
- Model escalation is controlled by the orchestrator and must follow the recorded escalation policy.
- Use one writer per worktree; concurrent implementation requires isolated branches/worktrees.
- Preserve failing evidence and make blockers visible in structured task state.

## Bootstrap scope

The repository bootstrap configured the engineering environment only. The
separate Ricoh GR Companion requirements prompt has now been accepted for
research/specification/planning. Do not create substantial application source,
mobile UI, backend services, databases, cloud infrastructure, or product
dependencies until the planning package is human-approved and decomposed into
an explicitly claimed implementation task.
