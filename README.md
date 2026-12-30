# Fuyi

An Android-first companion for the Fujifilm X-M5. The native prototype supports private recipes, photo references, and comparing linked examples. The browser prototypes explore recipe discovery, creator links, and sharing a photo with its recipe.

## Start here

- [Project brief](PROJECT_BRIEF.md) and [current status](PROJECT_STATUS.md)
- [Browser design comparison](prototypes/recipe-discovery/compare.html) and [photographer discovery](docs/product/photographer-discovery.md)
- [Feature and test map](docs/operations/feature-map.md)
- [Codex workflow](docs/operations/agent-workflow.md), [repository instructions](AGENTS.md), and [product skills](docs/operations/skills/)
- [Task queue and evidence](tasks/xm5.json)

## Local development

Use Node 24 and run `npm ci` followed by `npm run verify` or the individual checks in `package.json`. For Android, set up JDK 17 and the Android SDK packages listed in the [CI workflow](.github/workflows/foundation-quality.yml), then run `npm run android:build`.

To explore the browser prototypes, run `python -m http.server 8795 --bind 127.0.0.1 --directory prototypes` from the checkout and open [the comparison](http://127.0.0.1:8795/recipe-discovery/compare.html). Creator link matching and screenshot recognition are simulated. The browser prototype can generate a local JPEG.

The [Ricoh archive](ARCHIVE.md) preserves the previous project. The Codex workflow governs current work.
