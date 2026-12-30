# X-M5 human test cards · proposed only

No tests run. Require owner authorization per session. Use disposable images on backed-up media, adequate power, no credentials in logs and no firmware changes. Stop on heat, hang, unexpected writes or a request to weaken security. Wait for card activity to cease. Follow vendor guidance for recovery.

Record on every result: test ID, task, date, app version/build and commit (vendor version and commit N/A for XApp), camera model and firmware, phone and OS, starting pair state, resize setting, exact steps, expected and actual results, timings, redacted diagnostics, PASS/FAIL/PARTIAL and follow-up. Save separately per run in tasks/evidence/. Missing identity or comparison means PARTIAL. Keep originals local.

## XM5-A · FUJI-BASE · vendor baseline

Use the reference setup in PROJECT_BRIEF.md. Confirm installed versions at test time, including lens model and firmware. For A and C record transport and session separately. Wireless runs capture pairing, Wi-Fi handoff and reconnect prompts. USB-C runs capture cable data capability, current USB mode, permission prompts and reconnection after a clean disconnect. Skip pairing steps for cable runs. Log unsupported routes as such. Never carry a pass across transports.

Purpose: establish the owner's reference experience. Start with camera on, XApp closed and a known L JPEG with a local card reference. Record current settings. With consent use normal XApp pairing or an existing pair. Select the JPEG, observe network prompts and transfer. Compare phone dimensions, length and bytes locally to card. Close, reopen and repeat once. Record prompts, time and any resizing. Pass if both copies are readable and quality differences accounted for. Log pairing, join, transfer or fidelity failures separately. This cannot verify our app.

## XM5-B · FUJI-ALPHA · gallery references

On Android start offline with two local same-name photos and an empty journal. Cancel selection, then link one photo to a recipe and light. Repeat ten times. Link the second separately. Edit the recipe and restart. Confirm one link per intended pair and the prior revision intact. Interrupt saving and retry. Revoke access or remove a disposable test asset outside the app with consent. Require preserved notes and explicit reselection, no substitution. Test cloud-only offline, later recovery and unlinking. Pass only with no source mutation, retained original copy or orphan grant. Classify permission, provider, identity and recovery failures.

## XM5-ALPHA · FUJI-ALPHA · repeat a result

With participant consent start from two linked revisions and record the preferred one privately as ground truth. On a later walk find it by light, compare the changed settings and read the manual checklist. Capture time, correct revision, prompts, errors and voluntary return counts without images. Pass only with XM5-B linked in logs, business memo thresholds, working text scaling and screen reader, and no sensitive diagnostics. Report wrong revision, accessibility and missing media failures separately.

## XM5-C · FUJI-DIRECT · optional technical spike

Purpose: test a separately reviewed, permitted direct route. No SDK or settings changes under this card. Requires approved experimental build, identified transport and a known reference JPEG. Begin disconnected with vendor app closed. Obtain normal consent, discover or select body, establish session, read basic status if supported, request at most five media entries and copy one JPEG. End session, reconnect and repeat. Simulate phone-side loss between reads only. Verify safe recovery and local byte comparison. Pass only for two matching reads, no camera changes and recovery. Record unsupported operations individually. Classify discovery, authorization, transport, listing, fidelity or recovery failures. Stop if no legitimate route is available. No guessed protocol or fallback to a vendor result.
