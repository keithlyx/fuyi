# Dependency Governance

New dependencies require a written task-level justification before installation. For significant dependencies, record:

- purpose and affected boundary;
- maintenance activity and release health;
- license compatibility;
- security posture and auditability;
- native-platform footprint;
- considered alternatives;
- lock-in and removal cost.

Do not install packages merely to avoid writing trivial code. Native dependencies receive extra scrutiny because they affect build, signing, hardware, and deployment surfaces.
