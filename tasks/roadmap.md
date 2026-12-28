# Task Roadmap and State Model

## X-M5 work order

The JSON records in tasks/xm5.json are canonical for Fuji across all states.
Use the same fields as the Markdown schema. Never duplicate these in the legacy
folders. Read only current rows and direct dependencies. Keep finished rows
for dependency resolution and archive detailed evidence by ID.

1. FUJI-PLAN needs independent review, verification and recorded owner approval.
   Store the owner's decision in tasks/evidence/, set approval to that path,
   and record the chosen scope. Only the owner can authorize that transition.
   Use a JSON file with task FUJI-PLAN, decision APPROVED, owner, date,
   scope and route (notebook or direct-first). Check the actual decision
   against the conversation. CI checks shape and cannot authenticate consent.
2. After approval, prioritize BASE and ROUTE to test feasibility, and IDENTITY
   before installing anything. DIRECT depends on all three and separate physical
   authorization. Stop that lane on no-go. If direct-first is chosen, add DIRECT
   to RECIPE dependencies before releasing tasks. Never silently switch scope.
3. Notebook path: IDENTITY → RECIPE → IMPORT → ALPHA → RELEASE.
   Each task needs its own claim and verification. Release preparation excludes
   deployment. No downstream task is currently ready.

For completion set review_status and verification_status to PASS and reference
the review and machine records in evidence. Hardware tasks additionally link
a passing JSON record via hardware_result. See tasks/evidence/README.md.

## Lifecycle

`TODO` → `READY` → `CLAIMED` → `IN_PROGRESS` → `IMPLEMENTED` → `REVIEW` → `CHANGES_REQUIRED` → `VERIFICATION` → `DONE`

`BLOCKED` may be entered from any active state when a documented dependency, human gate, unavailable model, external uncertainty, or repeated failure prevents safe progress.

`DONE` requires implementation evidence, independent review, deterministic verification, and hardware evidence when the task declares hardware validation required.

## Ownership rules

- The orchestrator claims and assigns tasks.
- Workers do not self-select arbitrary roadmap tasks.
- A claimed task cannot be started independently by another worker.
- One writer owns one worktree at a time.
- Parallel work is allowed only for demonstrably independent tasks with non-overlapping interfaces and files.

## Directory conventions

- `tasks/active/` contains current claimed, in-progress, review, verification, and blocked-in-place work.
- `tasks/planned/` contains dependency-ordered future task records. Planned
  implementation tasks remain `BLOCKED` or `TODO` until their dependencies and
  human gates are satisfied; no planned task is implicitly ready.
- `tasks/blocked/` contains task records moved out of the active flow because a blocker needs separate attention.
- `tasks/completed/` archives finished task records; agents do not load the full archive by default.
- `tasks/escalations/` contains Sol and Astra escalation records.
- `tasks/evidence/` contains durable machine and human evidence references.
- `tasks/schemas/` contains the canonical record format.

## Dependency order

Future work follows the project lifecycle `DEFINE → RESEARCH → SPECIFY → PLAN → IMPLEMENT → REVIEW → VERIFY → INTEGRATE → SHIP PREPARATION`. Large systems are decomposed into subsystem-sized specs and task plans rather than one mega-spec. `/continue` reads `tasks/planned/` when selecting the next dependency-ready task.
