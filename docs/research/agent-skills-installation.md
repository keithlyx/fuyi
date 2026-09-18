# Agent Skills Installation Record

## Source

- Repository: https://github.com/addyosmani/agent-skills
- Fetched commit: `c004a74784a08295d52749b04cda634125b9a581`
- Fetched date: 2026-09-18
- Source license: MIT, copyright Addy Osmani 2025; see upstream `LICENSE`.

## Installed content

The contents of the upstream `skills/` directory were copied into the project-local OpenCode discovery path `.opencode/skills/`. The installation contains 25 skill directories, each with its own `SKILL.md`.

Only `skills/` was copied. The upstream root `AGENTS.md`, `CLAUDE.md`, repository commands, agents, hooks, evaluations, and other project-specific files were not copied into this repository.

## Discovery and loading

OpenCode discovers project skills from `.opencode/skills/<name>/SKILL.md` and loads matching skills on demand through its native skill mechanism. The role contracts do not preload the full catalogue. Agents must use only skills relevant to the active task, and a skill cannot broaden repository or agent permissions.

## Refresh procedure

To refresh the catalogue, fetch a new upstream commit into a temporary directory, record the new commit and license, copy only `skills/`, run the bootstrap validator, inspect the diff for unexpected files, and commit the provenance change with the skill update. Do not overwrite repository policy files with upstream project instructions.
