# X-M5 human test cards · proposed only

No tests run. Require owner authorization per session. Use disposable images on backed-up media, adequate power, no credentials in logs and no firmware changes. Stop on heat, hang, unexpected writes or a request to weaken security. Wait for card activity to cease. Follow vendor guidance for recovery.

Record on every result: test ID, task, date, app version/build and commit (vendor version and commit N/A for XApp), camera model and firmware, phone and OS, starting pair state, resize setting, exact steps, expected and actual results, timings, redacted diagnostics, PASS/FAIL/PARTIAL and follow-up. Save separately per run in tasks/evidence/. Missing identity or comparison means PARTIAL. Keep originals local.

## XM5-A · FUJI-BASE · vendor baseline

Purpose: establish the owner's reference experience. Start with camera on, XApp closed and a known L JPEG with a local card reference. Record current settings. With consent use normal XApp pairing or an existing pair. Select the JPEG, observe network prompts and transfer. Compare phone dimensions, length and bytes locally to card. Close, reopen and repeat once. Record prompts, time and any resizing. Pass if both copies are readable and quality differences accounted for. Log pairing, join, transfer or fidelity failures separately. This cannot verify our app.

## XM5-B · FUJI-IMPORT · selected file

Purpose: prove local workflow. Start offline with an empty notebook, one personal recipe and a local JPEG from A or a card reader. Cancel once, then import, link, change recipe, restart and select again. Verify original revision, unchanged source, one readable copy and explicit derivative status. Interrupt staging and retry. Pass only with no orphan or extra copy. Classify picker, space, persistence and attribution failures. Repeat per OS and include a same-name different file.

## XM5-C · FUJI-DIRECT · optional technical spike

Purpose: test a separately reviewed, permitted direct route. No SDK or settings changes under this card. Requires approved experimental build, identified transport and a known reference JPEG. Begin disconnected with vendor app closed. Obtain normal consent, discover or select body, establish session, read basic status if supported, request at most five media entries and copy one JPEG. End session, reconnect and repeat. Simulate phone-side loss between reads only. Verify safe recovery and local byte comparison. Pass only for two matching reads, no camera changes and recovery. Record unsupported operations individually. Classify discovery, authorization, transport, listing, fidelity or recovery failures. Stop if no legitimate route is available. No guessed protocol or fallback to a vendor result.
