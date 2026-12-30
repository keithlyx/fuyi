# Historical bootstrap self-test report

This snapshot predates the Luna/Sol build profile. For current roles use config/model-policy.yaml and scripts/validate-bootstrap.ps1.

Date: 2026-09-19

Command:

```text
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validate-bootstrap.ps1
```

Note: `pwsh` is not installed in this environment; Windows PowerShell 5.1 was
used for the equivalent read-only validator command.

Observed summary:

```text
PASS  required repository files
PASS  OpenCode JSON configuration
PASS  agent role files and resolved model state
PASS  agent modes and hidden emergency role
PASS  one-level delegation allowlist
PASS  role edit boundaries
PASS  project command files
PASS  structured task state
PASS  policy and secret protections
PASS  project-local skills and provenance
PASS  approved foundation scaffold and signing hygiene
MANUAL  OpenCode runtime inspection :: executable found; effective role bindings were checked separately with `opencode debug agent`.
SUMMARY  PASS=11 FAIL=0 MANUAL_MODEL_STATUS=RUNTIME_INSPECTION_REQUIRED
```

## Requested self-test matrix

|   # | Check                                                      | Result | Evidence or limitation                                                                                                                                                                  |
| --: | ---------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Orchestrator is configured as primary                      | PASS   | `.opencode/agents/orchestrator.md` has `mode: primary`.                                                                                                                                 |
|   2 | Orchestrator uses GPT Luna                                 | PASS   | `openai/gpt-5.6-luna` is configured and loaded.                                                                                                                                         |
|   3 | Researcher uses DeepSeek V4.1 Flash                        | PASS   | `ollama-cloud/deepseek-v4.1-flash` is configured and loaded.                                                                                                                            |
|   4 | Implementer uses DeepSeek V4.1 Flash                       | PASS   | `ollama-cloud/deepseek-v4.1-flash` is configured and loaded.                                                                                                                            |
|   5 | Reviewer uses GLM 5.3 Flash                                | PASS   | `ollama-cloud/glm-5.3-flash` is configured and loaded.                                                                                                                                  |
|   6 | Hardware-test-planner uses GPT Luna                        | PASS   | `openai/gpt-5.6-luna` is configured and loaded.                                                                                                                                         |
|   7 | Senior-engineer uses GPT Sol                               | PASS   | `openai/gpt-5.6-sol` is configured and loaded.                                                                                                                                          |
|   8 | Principal-escalation uses GPT Astra                        | PASS   | `openai/gpt-6-astra` is configured and loaded.                                                                                                                                          |
|   9 | Principal escalation is hidden/restricted                  | PASS   | `hidden: true`, read-only edit/task/bash permissions, emergency gate in role contract.                                                                                                  |
|  10 | Subagent depth is 1                                        | PASS   | `opencode.json` explicitly sets `subagent_depth: 1`; every subagent has `task: deny`.                                                                                                   |
|  11 | Orchestrator can invoke authorized workers                 | PASS   | `permission.task` allowlist names all six requested worker roles.                                                                                                                       |
|  12 | Ordinary subagents cannot recursively invoke workers       | PASS   | All six subagent role files set `task: deny`.                                                                                                                                           |
|  13 | Reviewer cannot edit repository files                      | PASS   | Reviewer has `edit: deny`; validator checks it.                                                                                                                                         |
|  14 | Researcher cannot edit application source                  | PASS   | Researcher edit wildcard is denied; only designated documentation paths are allowed.                                                                                                    |
|  15 | Implementer can modify designated safe test/bootstrap work | PASS   | Implementer edit wildcard is allowed while repository control paths are denied; tests and relevant technical docs remain available.                                                     |
|  16 | Destructive commands remain restricted                     | PASS   | Routine bash is allowed by command pattern; destructive Git/filesystem/device operations remain approval-gated, while credential, publishing, and authentication operations are denied. |
|  17 | Skills are discoverable                                    | PASS   | 25 project-local skill directories each contain matching `SKILL.md` frontmatter under `.opencode/skills/`.                                                                              |
|  18 | Project `AGENTS.md` exists                                 | PASS   | Root `AGENTS.md` exists and is listed in `opencode.json` instructions.                                                                                                                  |
|  19 | Structured task state exists                               | PASS   | Roadmap, schema, active task, blocked/completed/escalation/evidence directories exist.                                                                                                  |
|  20 | `PROJECT_STATUS.md` exists                                 | PASS   | Root dashboard exists and records the current foundation/review phase.                                                                                                                   |
|  21 | `/continue` and status-oriented commands exist             | PASS   | `.opencode/commands/continue.md`, `status.md`, `hardware-result.md`, and `review-status.md` exist.                                                                                      |
|  22 | Exact resolved model IDs are documented                    | PASS   | `config/model-policy.yaml` records all five standard `provider/model` IDs resolved by `opencode models`.                                                                                |
|  23 | Model-unavailable behavior is documented                   | PASS   | Availability policy distinguishes provider outage from reasoning escalation and prohibits silent substitution.                                                                          |
|  24 | Worktree/one-writer policy is documented                   | PASS   | `docs/policies/git-and-worktrees.md`, `AGENTS.md`, task schema, and `/continue` define ownership fields and isolation rules.                                                            |
|  25 | Escalation policies are documented                         | PASS   | Model policy, verification policy, escalation directories, and Sol/Astra role gates exist.                                                                                              |

## Runtime evidence

OpenCode 1.18.31 is installed. `opencode models` listed all five configured
standard IDs. `opencode debug config` reported `default_agent=orchestrator`
and `subagent_depth=1`. `opencode debug agent` reported the following effective
bindings:

| Agent                 | Mode     | Model                              | Hidden |
| --------------------- | -------- | ---------------------------------- | ------ |
| orchestrator          | primary  | `openai/gpt-5.6-luna`              | no     |
| researcher            | subagent | `ollama-cloud/deepseek-v4.1-flash` | no     |
| implementer           | subagent | `ollama-cloud/deepseek-v4.1-flash` | no     |
| reviewer              | subagent | `ollama-cloud/glm-5.3-flash`       | no     |
| hardware-test-planner | subagent | `openai/gpt-5.6-luna`              | no     |
| senior-engineer       | subagent | `openai/gpt-5.6-sol`               | no     |
| principal-escalation  | subagent | `openai/gpt-6-astra`               | yes    |

No provider request was made; this evidence verifies configuration loading and
model availability listing, not successful model inference or provider billing.

Routine repository reads, bounded edits, web research, package-manager commands,
builds, tests, lint, typecheck, formatting, validation, and read-only Git
inspection are allowed without repeated approval prompts. Human gates remain
for history mutation, destructive filesystem/device operations, secrets,
publishing, deployment, and authentication.

A bounded React Native/TypeScript foundation and its justified foundation
dependencies now exist after the recorded product-owner approval. No camera
protocol, product feature, physical-camera result, credential, or copied
upstream root `AGENTS.md` was added.

## Read-only review

The bootstrap-file formatter drift identified in foundation review cycle 1 was
repaired by excluding repository-control files from the application formatter
scope and restoring formatter-only changes. The validator now passes 11/11
repository checks. Foundation implementation review cycle 2 remains a separate
gate; this report does not claim hardware or provider-inference evidence.

## Readiness

`READY FOR PROJECT PROMPT: YES`

`READY FOR BOOTSTRAP CLOSURE: NO`

The repository bootstrap artifacts and bounded foundation baseline are present,
deterministic repository checks pass, and safe runtime role inspection is
complete. Human acceptance remains required for bootstrap closure, physical
camera operations, camera-protocol/native hardware dependencies, signing, and
publication.
