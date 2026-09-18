# Agentic OpenCode Bootstrap Design

## Status

Design for repository bootstrap only. No eventual application requirements are known or assumed.

## Objective

Create a durable, product-neutral OpenCode engineering environment that can take a later greenfield mobile-application requirements prompt through research, specification, planning, implementation, review, deterministic verification, hardware validation, and shipping preparation.

The repository is the source of truth for project state. Conversational context is not authoritative.

## Chosen approach

Use native OpenCode project configuration plus Markdown instruction files and repository-native structured task records. Keep the bootstrap deliberately thin:

- `opencode.json` for project-level instructions, conservative defaults, and agent registration where schema support is stable.
- `.opencode/agents/*.md` for the seven named roles, each with a role contract, model-policy reference, mode, and least-privilege permissions.
- `.opencode/commands/*.md` for `/continue`, `/status`, `/hardware-result`, and `/review-status`.
- `.opencode/skills/` for the upstream `agent-skills` pack, installed as a project-local skill catalogue and loaded on demand.
- `AGENTS.md` for concise repository-wide operating rules; it will not duplicate the future product specification.
- `tasks/` for structured task state, escalation records, evidence, and archival conventions.
- `docs/` for authoritative product, architecture, specification, research, testing, deployment, ADR, and operations areas.
- `scripts/` for deterministic bootstrap/configuration checks that do not modify application code.

Exact provider/model identifiers will not be guessed. Until an OpenCode CLI installation and configured providers are available, model fields will be represented by an explicit unresolved state and the required manual resolution will be recorded. A later operator can run `opencode models` and update the mapping without changing role contracts.

## Agent boundaries

The primary `orchestrator` coordinates state and delegates bounded work. The `researcher`, `implementer`, `reviewer`, `hardware-test-planner`, `senior-engineer`, and hidden emergency `principal-escalation` agents are subagents with explicit task permissions. Task depth is limited to one delegation level. Source editing, research/documentation editing, review, hardware procedures, and escalation advice are separated by role and permission.

The configuration will encode the requested model policy as a repository mapping and self-test expectation. Where OpenCode can enforce tool permissions, it will deny or ask by tool/command pattern. Where OpenCode cannot express a filesystem path distinction precisely, the role contract and deterministic inspection will document that limitation rather than claim stronger enforcement.

## State and evidence

`PROJECT_STATUS.md` is a short dashboard, not the task database. Each task record includes ID, status, owner, dependencies, scope, acceptance criteria, authoritative documents, verification requirements, hardware requirement, review status, and worktree metadata. Completed task records move to an archive area. Hardware results identify the application commit, build, device, firmware, OS, steps, expected/actual results, logs, outcome, and follow-up.

Capability and evidence are independent dimensions: capability is `SUPPORTED`, `PARTIAL`, `UNSUPPORTED`, or `UNKNOWN`; evidence is `OFFICIAL`, `SOURCE-VERIFIED`, `COMMUNITY-DOCUMENTED`, `HARDWARE-VERIFIED`, `INFERRED`, or `UNKNOWN`.

## Worktrees and Git

The canonical checkout contains trusted project state, planning, specifications, and integrated work. Implementation work uses one branch/worktree per writer when concurrent work exists. Every active task records its branch, worktree, owner/session, and status. Destructive Git operations, force pushes, history rewrites, deletion, release publication, and production deployment remain human-gated.

## Verification

The bootstrap self-test validates files, JSON/frontmatter structure, role names and modes, permissions, delegation allowlists, hidden escalation status, task schema, command presence, skill discovery paths, secret ignore rules, and documentation invariants. It reports unavailable OpenCode/model capabilities as blockers or manual actions; it does not simulate unavailable provider access or hardware success.

## Out of scope

- Any product feature, mobile UI, backend, database, cloud infrastructure, or application dependency.
- Guessed model identifiers, credentials, secrets, or provider configuration.
- A custom orchestration service, database, dashboard, queue, or message bus.
- Copying the upstream agent-skills repository's own `AGENTS.md` or project-specific configuration.

## References

- OpenCode agents: https://opencode.ai/docs/agents/
- OpenCode commands: https://opencode.ai/docs/commands/
- OpenCode skills: https://opencode.ai/docs/skills/
- OpenCode CLI model listing: https://opencode.ai/docs/cli/
- Upstream skills: https://github.com/addyosmani/agent-skills

