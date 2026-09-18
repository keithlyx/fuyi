# Evidence Conventions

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
