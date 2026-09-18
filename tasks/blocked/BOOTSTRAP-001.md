---
id: BOOTSTRAP-001
title: Bootstrap OpenCode multi-agent engineering environment
milestone: DEFINE
status: BLOCKED
priority: P0
owner: orchestrator
branch: master
worktree: D:\WebstormProjects\ricoh
owner_session: codex-bootstrap
dependencies: []
objective: Create a durable, product-neutral repository workflow for future OpenCode project development.
acceptance_criteria:
  - Project-specific AGENTS.md exists and contains the required operating rules.
  - Approved model policy is recorded without guessed provider/model IDs.
  - Seven role contracts exist with one-level delegation and least-privilege boundaries.
  - Structured task, escalation, and evidence state exists.
  - Worktree, source/licensing, dependency, secret, Git, verification, and escalation policies exist.
  - OpenCode lifecycle commands exist for continue, status, hardware results, and review status.
  - Upstream agent-skills are installed project-locally without copying its AGENTS.md.
  - Deterministic bootstrap self-test runs and produces an evidence report.
  - No application source, product dependency, credential, or invented product requirement is added.
in_scope:
  - Repository policies and documentation skeleton.
  - OpenCode project configuration and agent contracts.
  - Structured task/evidence state.
  - Project-local upstream skills.
  - Bootstrap self-test and report.
out_of_scope:
  - Eventual mobile application.
  - Application source, UI, backend, database, cloud infrastructure, and deployment.
  - Exact model ID resolution without an OpenCode installation.
authoritative_documents:
  - docs/superpowers/specs/2026-09-18-agentic-opencode-bootstrap-design.md
  - docs/superpowers/plans/2026-09-18-agentic-opencode-bootstrap.md
  - AGENTS.md
  - config/model-policy.yaml
risks:
  - OpenCode CLI and configured providers are unavailable in the current environment.
  - Tool-level permissions may not fully enforce path-level document boundaries.
  - Upstream skills may change and require provenance refresh.
verification_requirements:
  - pwsh -NoProfile -File scripts/validate-bootstrap.ps1
  - git diff --check
  - JSON, frontmatter, skill, and secret-ignore inspection
hardware_validation_requirement: NOT_REQUIRED
review_status: MANUAL_RUNTIME_REVIEW_REQUIRED
verification_status: PASS_REPOSITORY_CHECKS
review_cycle: 0
created: 2026-09-18
updated: 2026-09-18
---

# Bootstrap Task

This task owns only the engineering-environment bootstrap. Repository artifacts and deterministic checks are complete, but the task remains `BLOCKED` until OpenCode is installed, exact approved model IDs are resolved, and safe runtime inspection is performed.

Verification evidence: `reports/bootstrap-self-test.md` records 11 repository checks passing, zero failures, and the expected manual model-resolution action.

Blocking condition: `opencode` is not installed and configured providers are unavailable, so exact `provider/model` identifiers and live role/command/task-permission/skill discovery cannot be validated.
