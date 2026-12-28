# Proposed technical boundaries

Retain the React Native and TypeScript shell, platform builds and synthetic connection scenarios. Existing synthetic fixtures exercise transitions only. Historical native IDs must be reviewed before device installation. No new runtime libraries selected.

- Recipes owns immutable revisions and the manual dial checklist. A change creates a revision. A linked revision survives edits and removal from the active recipe list.
- Library owns import intent, private file ownership and associations. One asset may reference multiple revisions. An association records user attribution, never automatic camera truth.
- Platform ports own the picker, temporary access, storage and OS permission presentation. They return a cancellable byte stream, reported type and optional provenance. UI receives typed results, never native handles.
- Direct camera is optional and isolated. Introduce discovery, session, page and read operations only as evidence permits. No control methods on a read-only session. The picker works when this module is absent. Synthetic modules must stay out of the app dependency graph.

## Data and failure model

Selected → staging → validated → committed, or cancelled / retryable / failed. Bound file size and decoded dimensions before display. Use app-private temporary files and stream a content digest. Deduplicate identical bytes, never filenames. Distinguish an imported representation from a verified card original. Journal intent before copying, promote a complete file atomically on the same volume and reconcile the metadata transaction on restart. Test process death on either side of promotion. Never delete a source file. Review storage, encryption, OS backup exclusions and migrations before choosing a database.

For direct reads use disconnected → awaiting consent → connecting → ready → reading → recovering or action required. On loss invalidate the session and stale page handles. Reconfirm identity before retry and never silently reconnect to another camera. No writes during recovery.

Diagnostics retain only operation, error class, duration bucket and redacted build context. No media, EXIF, GPS, identifiers, passwords or network names in logs. Export only after preview and consent. Private copies may contain sensitive metadata. Explain retention before save and verify purge. No telemetry by default.
