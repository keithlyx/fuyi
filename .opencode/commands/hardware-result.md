---
description: Record human-returned hardware test evidence without inventing missing details.
agent: orchestrator
---

Treat `$ARGUMENTS` as a human-returned hardware result. Read the related task and any referenced procedure before updating state.

Require or preserve as `UNKNOWN` the test ID, related task, application commit SHA, build/version, hardware model, firmware, phone/device model, OS version, date, steps, expected result, actual result, logs or diagnostic references, `PASS`/`FAIL`/`PARTIAL`, and follow-up required. Do not fabricate omitted values or claim `HARDWARE-VERIFIED` without explicit human evidence.

Verify that the result identifies the tested application commit and firmware. Update capability and evidence quality separately. For failures or partial results, create or update follow-up work and keep the original evidence immutable. Do not treat one commit or firmware version as proof for later code or every device version.
