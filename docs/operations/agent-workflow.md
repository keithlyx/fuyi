# Working with agents on the X-M5

Use Codex built-in agents for orchestration, bounded implementation and fresh read-only review. OpenCode configuration is historical and is not invoked. Use the current Codex model for each role. Record the actual agent identifiers in evidence. Keep implementation, review and deterministic checks separate.

The [public pstack article](https://poteto.fyi/en/articles/the-complete-guide-to-pstack-pt-1/)
attributes the Feature Map and verification CLI approach to Lauren Tan. The
linked page is an unofficial compilation that links to the original public
article. The exact Antigravity chat was unavailable locally. This workflow is
a Codex adaptation and makes no claims about that conversation.

Use the [feature map](feature-map.md) to find routes and tests. Run
`npm run check:architecture` for transitive import checks and negative cases.
The check follows TypeScript-resolved imports, including type-only imports,
and rejects dependencies outside the explicit pure module list. Review that
list when extracting a pure helper. It cannot establish native runtime behavior
or detect arbitrary code execution. Use the Windows smoke runner only with an
explicitly authorized emulator target. Record its APK hash and scope. Preserve
separate review, command and device evidence.

Lauren Tan (poteto) describes coordinator and judge evaluations around 23:47 and feature-local work, import boundaries, lint and compiler diagnostics around 46–49 minutes in [this interview transcript](https://tobysguide.com/episodes/2026-08-24-lauren-tan-1000-prs-with-agents/). See also [her engineering talk](https://www.youtube.com/watch?v=O_zcc6Xl12g). Her useful distinction here is which mistakes CI can reject and which require judgment. The following rules are our adaptation.

1. Check customer value, alternative and stop condition against docs/product/business.md. Orchestrator selects one dependency-ready slice from tasks/xm5.json. Check owner approval, paths, branch and writer before claiming. Give a worker the smallest relevant spec, failure fixture, forbidden effects and exact return checks. Keep shared contracts single-writer. Parallelize independent read-only research only when useful.
2. Before work name one observable success and one counterexample. For gallery links, repeat the same reference and try different references with the same filename. For direct, contrast a real experimental read with an XApp copy. For recipes, confirm old links survive edits.
3. Keep feature logic local. The fast check rejects invalid work ordering and unsupported completion claims. The app entry must not import mocks or archived experiments. Run the full type, lint, secret and Jest checks separately. After a recurring mistake add the smallest reproducible failing case to CI.
4. A fresh independent Codex reviewer assesses evidence against acceptance, scope, counterexamples and regressions. Return severity, exact file, reproducible failure and smallest fix. Orchestrator records outcomes, unresolved risks and command exits. Never count a model's score as a hardware pass. Apply the two-cycle limit.
5. Track reopened tasks, first-pass failures and missing evidence per milestone. Use these to improve a test or simplify an interface. Avoid optimizing for PR count or launching a large agent fleet. No new services, permissions or model upgrades are needed.
