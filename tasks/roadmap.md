# Task Roadmap and State Model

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
