# Agentic OpenCode Bootstrap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bootstrap this empty Git repository into a product-neutral, production-oriented OpenCode multi-agent engineering environment with durable state, least-privilege role contracts, on-demand upstream skills, worktree rules, commands, and deterministic self-test evidence.

**Architecture:** Keep repository state in Markdown/YAML/JSON files and use native OpenCode project paths: `opencode.json`, `.opencode/agents`, `.opencode/commands`, and `.opencode/skills`. Use role contracts for boundaries, structured task records for durable workflow state, and a PowerShell validator for mechanical checks. Do not add an application runtime, external database, or orchestration service.

**Tech Stack:** OpenCode project configuration, Markdown, YAML frontmatter, JSON, PowerShell 7-compatible scripts, Git, Git worktrees, upstream `addyosmani/agent-skills` Markdown skills.

**Spec:** `docs/superpowers/specs/2026-09-18-agentic-opencode-bootstrap-design.md`

## Global Constraints

- Do not infer or implement the future application.
- Do not copy the upstream agent-skills repository's `AGENTS.md`.
- Do not guess provider/model identifiers; unresolved model mappings must be explicit and documented.
- The orchestrator is the only normal agent allowed to invoke subagents.
- Subagent depth is exactly one delegation level.
- Review is read-only and remains separate from deterministic verification.
- Hardware behavior is never marked verified without human hardware evidence.
- Destructive Git operations, force pushes, production deployment, release publication, and secret manipulation remain human-gated.
- One writer per worktree; concurrent implementation requires isolated branches/worktrees.
- New dependencies require written justification; bootstrap adds no application dependencies.

## File Map

- `AGENTS.md` — concise project operating contract.
- `PROJECT_BRIEF.md` — product-neutral placeholder for future product-owner requirements.
- `PROJECT_STATUS.md` — short human-readable dashboard.
- `.gitignore` — secret/build/editor protections.
- `opencode.json` — project instructions, conservative global permissions, and role registration metadata that is stable without provider IDs.
- `.opencode/agents/*.md` — seven role contracts with modes and least-privilege tool/task permissions.
- `.opencode/commands/*.md` — the four requested project commands.
- `.opencode/skills/*/SKILL.md` — project-local upstream skill catalogue, copied from the upstream `skills/` directory only.
- `config/model-policy.yaml` — approved display names, unresolved exact IDs, precedence, availability policy, and escalation policy.
- `config/permission-matrix.yaml` — human-readable role permission matrix and limitations.
- `tasks/roadmap.md` — milestone/state definitions and dependency order.
- `tasks/active/BOOTSTRAP-001.md` — structured bootstrap task record during execution.
- `tasks/completed/` — archive for completed task records.
- `tasks/blocked/` — blocked task records.
- `tasks/escalations/` — structured Sol/Astra escalation records.
- `tasks/evidence/` — machine and hardware evidence records.
- `tasks/schemas/task-frontmatter.md` — canonical task field schema.
- `tasks/evidence/README.md` — hardware/evidence record conventions.
- `docs/{product,architecture,specs,research,testing,deployment,adr,operations}/README.md` — authoritative documentation index skeletons.
- `docs/policies/{source-and-licensing,dependency-governance,secrets,git-and-worktrees,verification-and-escalation}.md` — future-work policies.
- `scripts/validate-bootstrap.ps1` — deterministic read-only bootstrap validator.
- `reports/bootstrap-self-test.md` — captured self-test results and manual actions.

---

### Task 1: Establish repository policy and documentation skeleton

**Files:**
- Create: `AGENTS.md`
- Create: `PROJECT_BRIEF.md`
- Create: `PROJECT_STATUS.md`
- Create: `.gitignore`
- Create: `docs/product/README.md`
- Create: `docs/architecture/README.md`
- Create: `docs/specs/README.md`
- Create: `docs/research/README.md`
- Create: `docs/testing/README.md`
- Create: `docs/deployment/README.md`
- Create: `docs/adr/README.md`
- Create: `docs/operations/README.md`
- Create: `docs/policies/source-and-licensing.md`
- Create: `docs/policies/dependency-governance.md`
- Create: `docs/policies/secrets.md`
- Create: `docs/policies/git-and-worktrees.md`
- Create: `docs/policies/verification-and-escalation.md`

**Interfaces:**
- `AGENTS.md` is loaded by OpenCode through the project `instructions` list in Task 2.
- `PROJECT_STATUS.md` and `PROJECT_BRIEF.md` are read by every future `/continue` flow.
- Policy documents are authoritative references for agent contracts and commands.

- [ ] **Step 1: Write the repository operating contract**

  Include the precedence order: technical/platform permissions, `AGENTS.md`, role contract, active task, loaded skill. Require reading `PROJECT_BRIEF.md`, `PROJECT_STATUS.md`, active task records, and only relevant docs before work. State durable repository truth, evidence rules, scope discipline, small dependency-ordered slices, separate implementation/review/verification, and orchestrator-controlled escalation.

- [ ] **Step 2: Write product/status placeholders**

  Keep `PROJECT_BRIEF.md` explicit that product requirements have not been provided and must not be inferred. Keep `PROJECT_STATUS.md` to phase, completed, blocked, model status, agent status, and next action.

- [ ] **Step 3: Add secret and policy protections**

  Ignore `.env`, `.env.*` except `.env.example`, keystores, signing material, service-account files, tokens, local OpenCode state, build output, and OS/editor noise. Policies must require source URLs/licenses, dependency justification, human legal decisions, one-writer worktrees, bounded review/debugging loops, and evidence capture.

- [ ] **Step 4: Add documentation indexes**

  Each index names its future authority and says not to populate product content during bootstrap. ADR guidance must limit records to consequential decisions that are expensive to reverse.

- [ ] **Step 5: Run structural checks**

  Run `Get-ChildItem -Recurse` against the created paths and `git diff --check`. Confirm no product terms, app dependencies, credentials, or copied upstream `AGENTS.md` appear.

- [ ] **Step 6: Commit**

  Commit with `docs: establish repository operating policies`.

### Task 2: Configure model policy and OpenCode project defaults

**Files:**
- Create: `config/model-policy.yaml`
- Create: `config/permission-matrix.yaml`
- Create: `opencode.json`

**Interfaces:**
- Role files reference the display names and availability rules in `config/model-policy.yaml`.
- `opencode.json` loads `AGENTS.md`, `PROJECT_STATUS.md`, and `PROJECT_BRIEF.md` as project instructions.
- The config must remain valid without a guessed provider/model ID.

- [ ] **Step 1: Record approved display-name policy**

  Map `GPT Luna`, `DeepSeek V4.1 Flash`, `GLM 5.3 Flash`, `GPT Sol`, and `GPT Astra` to `exact_id: null`, `resolution_status: MODEL_UNAVAILABLE`, and the exact command `opencode models`. Record preference order, normal workflow, availability-vs-reasoning distinction, and emergency-only Astra gate.

- [ ] **Step 2: Record permission matrix**

  Define role capabilities, denied capabilities, task invocation allowlist, and the known limitation that OpenCode tool permissions are tool/command-oriented rather than a complete path-based filesystem MAC policy.

- [ ] **Step 3: Write valid project config**

  Use `$schema: https://opencode.ai/config.json`, `instructions` for the three root documents, conservative global permissions (`edit: ask`, `bash: ask`, `task: deny`, `external_directory: deny`), and watcher ignores for `.git`, build output, and dependencies. Do not set `model` or provider credentials while exact IDs are unresolved.

- [ ] **Step 4: Validate JSON and policy shape**

  Parse `opencode.json` with PowerShell `ConvertFrom-Json` and inspect the YAML-like policy text for all five approved display names, `MODEL_UNAVAILABLE`, `opencode models`, and `GPT Astra` emergency conditions.

- [ ] **Step 5: Commit**

  Commit with `chore: define model and permission policy`.

### Task 3: Add least-privilege agent role contracts

**Files:**
- Create: `.opencode/agents/orchestrator.md`
- Create: `.opencode/agents/researcher.md`
- Create: `.opencode/agents/implementer.md`
- Create: `.opencode/agents/reviewer.md`
- Create: `.opencode/agents/hardware-test-planner.md`
- Create: `.opencode/agents/senior-engineer.md`
- Create: `.opencode/agents/principal-escalation.md`

**Interfaces:**
- Each Markdown filename is the OpenCode agent name.
- `orchestrator` uses `mode: primary`; all other roles use `mode: subagent`.
- `principal-escalation` uses `hidden: true` and is advisory/read-only.
- All role prompts use the standard delegation or return contracts from the request.

- [ ] **Step 1: Define orchestrator**

  Give it full repository read/search and planning/state documentation permissions, `task` allow rules only for `researcher`, `implementer`, `reviewer`, `hardware-test-planner`, `senior-engineer`, and `principal-escalation`, and deny routine source edits, dependency installation, deployment, and destructive shell. Require task claiming, bounded packets, state updates, review-loop bounds, and escalation records.

- [ ] **Step 2: Define researcher and hardware planner**

  Allow read/search and designated research or hardware-test documentation edits. Deny application source edits, deployment, destructive shell, and task invocation. Require evidence classifications and the exact hardware procedure/result fields.

- [ ] **Step 3: Define implementer**

  Allow source/test/relevant-doc edits and safe development commands. Set destructive Git, force push, production deployment, secret manipulation, unrelated infrastructure changes, and subagent invocation to ask or deny according to the policy matrix. Require bounded tasks, explicit acceptance criteria, and evidence-based returns.

- [ ] **Step 4: Define reviewer, senior, and principal roles**

  Make reviewer read-only with test/lint/typecheck inspection; senior read-only by default for difficult internal blockers; principal hidden, read-only, and callable only after the recorded Sol escalation gate. Require severity classifications and structured outputs.

- [ ] **Step 5: Check frontmatter and contracts**

  Verify required `description` and `mode`, unresolved model status references, no role invokes subagents except orchestrator, and no role claims hardware success. Confirm prompt text does not preload all skills.

- [ ] **Step 6: Commit**

  Commit with `chore: add OpenCode agent role contracts`.

### Task 4: Create structured task, evidence, and worktree state

**Files:**
- Create: `tasks/roadmap.md`
- Create: `tasks/schemas/task-frontmatter.md`
- Create: `tasks/evidence/README.md`
- Create: `tasks/active/BOOTSTRAP-001.md`
- Create: `tasks/blocked/.gitkeep`
- Create: `tasks/completed/.gitkeep`
- Create: `tasks/escalations/.gitkeep`
- Create: `tasks/evidence/.gitkeep`

**Interfaces:**
- Task files use YAML frontmatter with the fields defined in `tasks/schemas/task-frontmatter.md`.
- `BOOTSTRAP-001` tracks this bootstrap and transitions `IN_PROGRESS` → `VERIFICATION` → `DONE` only after the self-test report exists.
- Commands in Task 5 read these directories and statuses.

- [ ] **Step 1: Define state vocabulary and roadmap**

  Define `TODO`, `READY`, `CLAIMED`, `IN_PROGRESS`, `IMPLEMENTED`, `REVIEW`, `CHANGES_REQUIRED`, `VERIFICATION`, `BLOCKED`, and `DONE`, plus dependency ordering and archive rules. State that `DONE` requires implementation, review, deterministic verification, and any required hardware evidence.

- [ ] **Step 2: Define task schema**

  Require `id`, `title`, `milestone`, `status`, `priority`, `owner`, `branch`, `worktree`, `dependencies`, `objective`, `acceptance_criteria`, `in_scope`, `out_of_scope`, `authoritative_documents`, `risks`, `verification_requirements`, `hardware_validation_requirement`, `review_status`, `verification_status`, `created`, and `updated`.

- [ ] **Step 3: Define evidence conventions**

  Separate capability from evidence quality. Define hardware result fields: test ID, related task, commit SHA, build/version, hardware, firmware, phone/device, OS, date, steps, expected/actual, logs, outcome, and follow-up.

- [ ] **Step 4: Seed the bootstrap task**

  Set `BOOTSTRAP-001` to `IN_PROGRESS`, owner `orchestrator`, branch `master`, worktree `D:\WebstormProjects\ricoh`, no dependencies, bootstrap acceptance criteria, and explicit out-of-scope application development.

- [ ] **Step 5: Commit**

  Commit with `chore: add durable task and evidence state`.

### Task 5: Add OpenCode lifecycle commands

**Files:**
- Create: `.opencode/commands/continue.md`
- Create: `.opencode/commands/status.md`
- Create: `.opencode/commands/hardware-result.md`
- Create: `.opencode/commands/review-status.md`

**Interfaces:**
- `/continue` is an orchestrator command and consumes `$ARGUMENTS` only as optional context; it reads `PROJECT_STATUS.md`, `tasks/roadmap.md`, and active/blocked tasks.
- `/status` and `/review-status` are read-only summaries.
- `/hardware-result` accepts `$ARGUMENTS` as human-returned evidence and must refuse to invent missing fields.

- [ ] **Step 1: Write `/continue`**

  Instruct it to read current state, select the highest-priority dependency-ready task, claim it before delegation, create the correct bounded task packet, update status, and stop at blockers/human gates. Require one-writer worktree checks.

- [ ] **Step 2: Write `/status`**

  Instruct it to summarize phase, active tasks, recent completed work, blocked tasks, risks, model availability, and dependency-ready next tasks without editing files.

- [ ] **Step 3: Write `/hardware-result`**

  Instruct it to parse human evidence, preserve unknown fields as unknown, verify commit/build/device identity, update capability/evidence state, and create follow-up work for failures or partial results. It must not claim a test passed without explicit human evidence.

- [ ] **Step 4: Write `/review-status`**

  Instruct it to list tasks in `REVIEW`, `CHANGES_REQUIRED`, and `VERIFICATION`, including review cycle count and missing deterministic evidence, without edits.

- [ ] **Step 5: Commit**

  Commit with `chore: add OpenCode lifecycle commands`.

### Task 6: Install the upstream skill catalogue project-locally

**Files:**
- Create: `.opencode/skills/<skill-name>/SKILL.md` for every directory under the upstream repository's `skills/` directory.
- Create: `docs/research/agent-skills-installation.md`

**Interfaces:**
- Every installed skill is discoverable at `.opencode/skills/<name>/SKILL.md`.
- Only upstream `skills/` content is copied; upstream project `AGENTS.md`, `.claude/`, commands, agents, hooks, and evaluations are not copied.
- `docs/research/agent-skills-installation.md` records upstream URL, fetched commit/tag, date, copied path, license/source note, and discovery verification.

- [ ] **Step 1: Fetch upstream source**

  Run `git clone --depth 1 https://github.com/addyosmani/agent-skills.git` into a temporary directory outside the project, record `git rev-parse HEAD`, and do not expose credentials in logs.

- [ ] **Step 2: Copy only the skill directories**

  Create `.opencode/skills` and copy each child directory of the upstream `skills` directory. Do not copy the upstream root instruction files or unrelated repository folders.

- [ ] **Step 3: Validate skill structure**

  Confirm every copied directory has `SKILL.md`, required `name`/`description` frontmatter, and a name matching the directory. Confirm no copied root `AGENTS.md` exists.

- [ ] **Step 4: Record provenance and progressive loading**

  Document that OpenCode discovers project skills from `.opencode/skills/<name>/SKILL.md` and loads them on demand; do not add a prompt that preloads every skill.

- [ ] **Step 5: Commit**

  Commit with `chore: install project-local agent skills`.

### Task 7: Implement deterministic bootstrap self-test

**Files:**
- Create: `scripts/validate-bootstrap.ps1`
- Create: `reports/bootstrap-self-test.md`

**Interfaces:**
- `scripts/validate-bootstrap.ps1` exits `0` only when all repository-mechanical checks pass; it reports external/manual checks separately and exits nonzero only for missing or malformed repository artifacts.
- The report records pass/fail/manual status for all 25 requested self-test items.

- [ ] **Step 1: Add path and format checks**

  Check required files/directories, parse `opencode.json`, verify each agent frontmatter, verify command frontmatter, scan skill names/frontmatter, and check secret-ignore patterns.

- [ ] **Step 2: Add role and delegation checks**

  Check seven roles, primary/subagent modes, hidden Astra, task allowlist on orchestrator, no task permission on other roles, reviewer edit denial, researcher application-source denial, and explicit unresolved model mappings.

- [ ] **Step 3: Add state/policy checks**

  Check `AGENTS.md`, `PROJECT_STATUS.md`, structured task folders/schema, worktree policy, escalation policy, capability/evidence semantics, commands, upstream provenance, and no copied upstream `AGENTS.md`.

- [ ] **Step 4: Generate evidence report**

  Run the validator, capture exact command/date/environment facts, state that OpenCode CLI/model IDs are unavailable locally, and list manual actions without fabricating results. Mark repository checks PASS and unresolved provider/CLI checks MANUAL/BLOCKED.

- [ ] **Step 5: Update bootstrap task state**

  Move `BOOTSTRAP-001` to `VERIFICATION`, attach the self-test report, then to `DONE` only if all in-repository acceptance criteria pass. Keep the model resolution as a clearly documented manual action rather than falsely marking it configured.

- [ ] **Step 6: Commit**

  Commit with `test: add deterministic bootstrap self-test`.

### Task 8: Final verification and handoff

**Files:**
- Modify: `PROJECT_STATUS.md`
- Modify: `tasks/completed/BOOTSTRAP-001.md`
- Modify: `reports/bootstrap-self-test.md`

**Interfaces:**
- The final status dashboard is concise and points to the self-test report and model-resolution blocker.
- The completed task record is archived with final commit, verification command, and manual actions.

- [ ] **Step 1: Run the full verification set**

  Run `pwsh -NoProfile -File scripts/validate-bootstrap.ps1`, `git diff --check`, `git status --short`, JSON parsing, skill structure checks, and a forbidden-content scan for application scaffolding and secrets.

- [ ] **Step 2: Inspect the diff**

  Confirm only bootstrap files exist, the upstream root `AGENTS.md` was not copied, no application code/dependencies exist, and the design/plan/spec references are current.

- [ ] **Step 3: Update final durable state**

  Set `PROJECT_STATUS.md` to phase `Agentic repository bootstrap`, completed bootstrap, model/CLI manual action, no product blockers, and next `Await project kickoff requirements`. Archive `BOOTSTRAP-001` under `tasks/completed/`.

- [ ] **Step 4: Commit final state**

  Commit with `chore: complete OpenCode bootstrap`.

- [ ] **Step 5: Produce the final bootstrap report**

  Report CREATED, AGENTS, MODEL MAPPINGS, PERMISSIONS, TASK/STATE SYSTEM, WORKTREE POLICY, COMMANDS, SKILLS STATUS, SELF-TEST RESULTS, BLOCKERS, MANUAL ACTION REQUIRED, and `READY FOR PROJECT PROMPT: NO` while exact model IDs/OpenCode installation remain unavailable. If the user installs OpenCode and resolves mappings later, rerun the validator and update the report.

## Verification Matrix

| Requirement | Plan coverage | Evidence |
|---|---|---|
| Product-neutral bootstrap | Tasks 1, 8 | No application files/dependencies; scope scan |
| Agent roles/models | Tasks 2, 3, 7 | Frontmatter/config inspection; unresolved mapping report |
| Least privilege/depth | Tasks 2, 3, 7 | Permission matrix and validator |
| Durable task state | Task 4 | Schema, roadmap, bootstrap task, archive |
| Worktree isolation | Tasks 1, 4 | Git/worktree policy and task fields |
| Commands | Task 5 | Four `.opencode/commands` files |
| Progressive skills | Task 6 | Project-local skill provenance and discovery check |
| Hardware evidence | Tasks 1, 4, 5 | Evidence README and command contract |
| Escalation | Tasks 1, 2, 3 | Policy, model policy, role contracts |
| Deterministic self-test | Tasks 7, 8 | Validator output and report |

