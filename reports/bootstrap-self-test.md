# Bootstrap Self-Test Report

Date: 2026-09-18

Command:

```text
pwsh -NoProfile -File scripts/validate-bootstrap.ps1
```

Observed summary:

```text
PASS  required repository files
PASS  OpenCode JSON configuration
PASS  agent role files and unresolved model state
PASS  agent modes and hidden emergency role
PASS  one-level delegation allowlist
PASS  role edit boundaries
PASS  project command files
PASS  structured task state
PASS  policy and secret protections
PASS  project-local skills and provenance
PASS  product-neutral bootstrap scope
MANUAL  OpenCode CLI/model mapping :: opencode executable is not installed; run opencode models after installation and update config/model-policy.yaml.
SUMMARY  PASS=11 FAIL=0 MANUAL_MODEL_STATUS=MODEL_UNAVAILABLE
```

## Requested self-test matrix

| # | Check | Result | Evidence or limitation |
|---:|---|---|---|
| 1 | Orchestrator is configured as primary | PASS | `.opencode/agents/orchestrator.md` has `mode: primary`. |
| 2 | Orchestrator uses GPT Luna | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 3 | Researcher uses DeepSeek V4.1 Flash | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 4 | Implementer uses DeepSeek V4.1 Flash | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 5 | Reviewer uses GLM 5.3 Flash | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 6 | Hardware-test-planner uses GPT Luna | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 7 | Senior-engineer uses GPT Sol | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 8 | Principal-escalation uses GPT Astra | MANUAL | Display-name assignment is recorded; exact provider/model ID cannot be resolved without OpenCode. |
| 9 | Principal escalation is hidden/restricted | PASS | `hidden: true`, read-only edit/task/bash permissions, emergency gate in role contract. |
| 10 | Subagent depth is 1 | PASS | Orchestrator has an explicit six-role allowlist; every subagent has `task: deny`. |
| 11 | Orchestrator can invoke authorized workers | PASS | `permission.task` allowlist names all six requested worker roles. |
| 12 | Ordinary subagents cannot recursively invoke workers | PASS | All six subagent role files set `task: deny`. |
| 13 | Reviewer cannot edit repository files | PASS | Reviewer has `edit: deny`; validator checks it. |
| 14 | Researcher cannot edit application source | PASS | Researcher edit wildcard is denied; only designated documentation paths are allowed. |
| 15 | Implementer can modify designated safe test/bootstrap work | PASS | Implementer edit wildcard is allowed while repository control paths are denied; tests and relevant technical docs remain available. |
| 16 | Destructive commands remain restricted | PASS | Global bash is approval-gated; role contracts deny or ask for destructive Git/deployment/secret actions; policy documents the human gate. |
| 17 | Skills are discoverable | PASS | 25 project-local skill directories each contain matching `SKILL.md` frontmatter under `.opencode/skills/`. |
| 18 | Project `AGENTS.md` exists | PASS | Root `AGENTS.md` exists and is listed in `opencode.json` instructions. |
| 19 | Structured task state exists | PASS | Roadmap, schema, active task, blocked/completed/escalation/evidence directories exist. |
| 20 | `PROJECT_STATUS.md` exists | PASS | Root dashboard exists and records the current bootstrap phase. |
| 21 | `/continue` and status-oriented commands exist | PASS | `.opencode/commands/continue.md`, `status.md`, `hardware-result.md`, and `review-status.md` exist. |
| 22 | Exact resolved model IDs are documented | MANUAL | `config/model-policy.yaml` explicitly records `exact_id: null` and the required `opencode models` resolution command. |
| 23 | Model-unavailable behavior is documented | PASS | Availability policy distinguishes provider outage from reasoning escalation and prohibits silent substitution. |
| 24 | Worktree/one-writer policy is documented | PASS | `docs/policies/git-and-worktrees.md`, `AGENTS.md`, task schema, and `/continue` define ownership fields and isolation rules. |
| 25 | Escalation policies are documented | PASS | Model policy, verification policy, escalation directories, and Sol/Astra role gates exist. |

## Runtime limitation

The OpenCode CLI is not installed in the current environment, so live loading of `opencode.json`, agent discovery, command discovery, task-tool enforcement, provider access, and exact model availability cannot be executed here. The repository configuration follows the current documented OpenCode project paths and permission syntax; after OpenCode is installed, run `opencode models`, replace the five `exact_id: null` values with verified `provider/model` IDs, and rerun this validator plus a safe runtime inspection.

No application source, product dependency, credential, or copied upstream root `AGENTS.md` was added.

## Read-only review

Fresh repository review after implementation found no functional, scope, secret, or whitespace issues after the plan EOF fix. The configured OpenCode reviewer role is present and read-only by configuration, but a live GLM reviewer invocation could not be performed because the OpenCode CLI is not installed. This remains a manual runtime action, not a silently assumed pass.

## Readiness

`READY FOR PROJECT PROMPT: NO`

The repository bootstrap artifacts are present and deterministic repository checks pass. Before accepting a project-requirements prompt, install/configure OpenCode, run `opencode models`, resolve all five approved exact `provider/model` IDs in `config/model-policy.yaml`, apply those IDs to the role configuration, and perform a safe runtime inspection of agent, command, task-permission, and skill discovery behavior.
