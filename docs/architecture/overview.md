# Gallery architecture proposal

Keep React Native and TypeScript. No new runtime dependencies. Before device installs separate the old native identity. Shared domain code owns recipes, immutable revisions, attributed examples and preferences per lighting context. A photo can illustrate multiple versions. The same reference and revision form one link. Expose changed, unchanged and unknown values. User choices are observations, never proof of camera configuration.

## Media boundary

A native adapter selects, resolves, previews and releases an opaque reference. Shared states are available, cancelled, temporarily offline, access lost and missing (only if confirmed). No filesystem paths, Android URIs or Apple identifiers in business logic. Never depend on the camera module or fixtures. No app-owned original or persistent preview cache. Bound in-memory previews and discard on backgrounding. Local records contain IDs, settings, manual notes, optional light, preference, attribution and the protected reference. Exclude sensitive data from logs and backups. Explain loss on uninstall and provide an export/delete plan before paid release.

- Android first. Use [Photo Picker](https://developer.android.com/training/data-storage/shared/photo-picker) with supported fallbacks. Request persistent read access only for confirmed selections where supported. Handle refused or evicted grants, process death, reboot and cloud unavailability. Never request blanket storage access to repair a link.
- iOS compatibility. [PHPicker and PhotoKit](https://developer.apple.com/videos/play/wwdc2020/10652/) have distinct access semantics. A picker result alone cannot guarantee later asset access. Use an identifier only when available and authorized. Test limited access, reselection and iCloud offline separately. Do not persist provider temporary URLs. Never block Android validation on Apple hardware.

## Failure semantics

If durable access cannot be acquired, return a recoverable error and leave the link unchanged. If saving fails after acquisition, release the new grant when no existing link uses it. An example may remain unassigned until the user explicitly chooses a revision. Attribution must deduplicate the resulting reference and revision pair.

Pick → preview → confirm → acquire supported grant → transactionally save link and attribution. On cancellation leave state unchanged. Reconcile orphan grants after interruption. Resolve on demand, keep notes when unavailable, and replace only after explicit confirmation. Release old access only after the new reference commits and no other link needs it. An edited asset may change visually. Label examples as current gallery content. The recipe revision is the historical record. Test both adapters against the same state transitions with fake tokens.

Direct integration is isolated. Require separate permission, licensing and physical evidence per route. A future transfer would write once to the system gallery with consent and then reuse the reference path. Never mutate camera originals. Do not equate XApp transfer, picker access or synthetic tests with direct support.
