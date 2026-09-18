# Git and Worktree Policy

Prefer small coherent branches and descriptive commits such as `feat(...)`, `fix(...)`, `test(...)`, `docs(...)`, and `refactor(...)`.

The canonical checkout contains trusted project state, planning, specifications, and integrated work. Concurrent implementation uses one branch and one worktree per writer. Every active task records its task ID, branch, worktree, owner/session, and status.

Never autonomously force-push, rewrite shared history, delete remote branches, reset shared work, or delete material evidence. Production deployment, release publication, and other irreversible actions require explicit human approval.
