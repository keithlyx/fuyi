# X-M5 Android prototype

Android first, gallery references, shared iOS-compatible domain. Owner priorities recorded in PROJECT_BRIEF.md. Lens and OS details deferred to test preparation. No physical activity or SDK use approved.

The owner said proceed to the Android prototype. The decision is recorded in tasks/evidence/prototype-approval.json and covers IDENTITY through COMPARE only. No production claim or approved release. BOOTSTRAP-001 still needs human acceptance.

The owner directed use of Codex. FUJI-PLAN, FUJI-IDENTITY, FUJI-RECIPE, FUJI-IMPORT and FUJI-COMPARE passed independent review and local checks. All 125 automated tests pass. The bundled Android debug APK and recovery instrumentation APK compile. Native recovery tests and device behavior remain unverified until an authorized device session. Future hardware, SDK and release work remains separately gated. See tasks/xm5.json for current state and tasks/evidence/ for review and verification records.

The debug APK is at android/app/build/outputs/apk/debug/app-debug.apk. Follow the proposed XM5-B card in docs/testing/x-m5.md when a device session is separately authorized. The iOS contract uses a shared domain and a fake adapter; a native iOS app has not been implemented.

The Pixel 10 Android 17 emulator launched the app and passed gallery isolation instrumentation. Recipes, New recipe and Field notes were inspected. The app was left open on Recipes. See tasks/evidence/codex-pixel-emulator.json. Physical XM5-B validation remains open.

## Offline notebook improvements

FUJI-NOTEBOOK and FUJI-VERIFY-WORKFLOW passed independent Luna review and deterministic verification. The notebook has guided entry, searchable Recipes and photo-led Field notes, direct exact-revision checklists, and more editable JPEG settings. The final debug APK passed the Recipes, New recipe, Back and Field notes smoke test on Pixel 10 Android 17. All 131 Jest tests passed. The separate historical instrumentation run applies to its recorded APK.

The Codex workflow now has a feature map, architecture checks wired into CI and local verification, and an emulator-only smoke runner. See docs/operations/feature-map.md. The referenced Antigravity conversation was absent from the available local history. This is an adaptation of Lauren Tan's public approach.

Portable backup and restore, physical XM5-B, native iOS validation and commercial validation remain open.

## Product design comparison

The owner approved product discovery, skill setup and two clickable concepts. Start at prototypes/photo-notebook/index.html and use the scenario in docs/product/product-roadmap.md. The browser check exercised the same linked-revision and checklist task in both concepts at phone width. This is a design experiment with generated fixtures. The production direction awaits owner selection.

Codex user skills installed for this cycle are photo-notebook-market-research, photo-notebook-roadmap and photo-notebook-product-design. Luna agents researched competitors, ranked opportunities and built the comparison. The ranked roadmap is advisory and keeps the existing hardware and release gates.

## Recipe discovery and photo sharing

The owner chose recipe discovery and photo sharing as the product direction. The clickable Grain & Light experiment is at prototypes/recipe-discovery/index.html. Luna implemented the prototype and Sol independently reviewed it. Browser verification passed for a mapped YouTube link, an unmatched TikTok link, an editable simulated screenshot draft, saving recipes, and downloading a photo with its recipe card. The social and screenshot inputs are fixtures. The production Android app has no changes from this design slice. See tasks/xm5.json and docs/product/recipe-discovery-proposal.md.

After owner feedback, the browser prototype now uses a compact phone layout, photo-led Discover feed, persistent bottom navigation, and bottom sheets for import and recipe details. The refreshed design passed the browser smoke test through JPEG export.

The current browser experiment replaces the darkroom theme with a two-column gallery and optional full-width view. Search and filters persist across layout changes. Independent review led to a layout control hint and automatic checklist reveal on save. Edge checks covered final-row clearance and checklist access at 360 × 680, search and layout switching at 390 × 844, and both fixture imports through JPEG export at 430 × 932. Owner design selection remains open.

## Discovery design comparison

The [photographer discovery brief](docs/product/photographer-discovery.md) maps four provisional behavior profiles and the journey from discovering a look to reusing it. The [field-study guide](docs/product/photographer-field-study.md) defines recruitment, interview prompts, comparable walkthrough tasks and decision gates. This round used public sources and the existing prototype. Participant research and hardware evidence remain open.

Owner feedback favored Finder's browsing, Editions' serif typography and Proof's comparison. The [animated mix](prototypes/recipe-discovery/index.html?concept=hybrid) combines them in one browser concept with separate local saves. Edge smoke checks exercised frame navigation, the current frame seeding A/B comparison, sample replacement, return to Finder, saving, export preview and reduced motion. The comparison uses independent sample photos.

Open [Finder, Editions and Proof](prototypes/recipe-discovery/compare.html) to compare a frame scale, photographer-led issues and paired recipe settings. The [research and evaluation plan](docs/product/discovery-directions.md) records references, tradeoffs and stop conditions. Independent review and Edge checks passed for FUJI-DIRECTIONS. Each concept has separate local saves. The original gallery remains available. Owner selection is open. No native changes.
