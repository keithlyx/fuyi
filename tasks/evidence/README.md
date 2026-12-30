# Evidence Conventions

For X-M5 use JSON under tasks/evidence/ with fields test_id, task, commit,
build, camera, firmware, phone, os, date, steps, expected, actual, logs,
outcome, follow_up. Use UNKNOWN when omitted. Only XM5-A can use N/A for
the vendor commit. Attach hardware_result to the task, never reuse vendor
evidence for the experimental path. ALPHA links the XM5-B device record and uses a distinct XM5-ALPHA record
summarizing the PRD walkthrough with per-platform runs linked in logs.
Archive superseded results with their original IDs and preserve references.

Capability and evidence quality are separate fields.

Capability values:

- `SUPPORTED`
- `PARTIAL`
- `UNSUPPORTED`
- `UNKNOWN`

Evidence quality values:

- `OFFICIAL`
- `SOURCE-VERIFIED`
- `COMMUNITY-DOCUMENTED`
- `HARDWARE-VERIFIED`
- `INFERRED`
- `UNKNOWN`

## Hardware result record

Every hardware result records:

- test ID;
- related task;
- application commit SHA;
- build/version if available;
- hardware model;
- hardware firmware;
- phone/device model;
- OS version;
- date;
- steps;
- expected result;
- actual result;
- logs or diagnostic references;
- `PASS`, `FAIL`, or `PARTIAL`;
- follow-up required.

Evidence is tied to the application commit and firmware that produced it. One commit or firmware version does not permanently prove later code or every device version.
