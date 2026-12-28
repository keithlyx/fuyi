# Proposed release scope

**Status:** Proposed for product-owner review

## Alpha: reliable connect and import

### Include

- previously paired-camera discovery/connection and explicit recovery;
- My GR basics: model, firmware, battery/storage where observed;
- recent bounded media browsing;
- persistent media history and conservative new-item detection;
- Import New with durable per-item queue, retry, cancellation, and restart
  reconciliation;
- local diagnostics and actionable permission/Wi-Fi/sleep guidance;
- supported model/firmware capability transparency;
- accessible core states and privacy-first permission flow;
- mock failure scenarios and first physical feasibility evidence for declared
  support rows.

### Exclude unless evidence changes the decision

- broad remote controls/live view;
- Looks editing/writing;
- Setups;
- cloud/community/account infrastructure;
- multi-brand support, editor, AI, social, advertising, subscription;
- firmware flashing through undocumented paths.

### Alpha exit

The declared support slice can complete returning connection → recent page →
new count → Import New with no false completion, durable partial failure, or
privacy violation, across the tested hardware/platform matrix. Unknown rows
remain visibly unsupported/unknown rather than silently enabled.

## Beta: supported shooting and interruption-tolerant transfer

### Include conditionally

- OS-permitted foreground/background/resumable transfer with honest limits;
- RAW/JPEG logical grouping where hardware evidence supports safe matching;
- reliable remote shutter;
- basic live view only for explicitly verified combinations;
- justified geotagging and improved permissions;
- expanded accessibility, performance, and dogfood coverage.

### Beta exit

Transfer and remote-shutter recovery behavior is hardware-tested, measured,
accessible, and documented for every advertised combination. Background work is
described as best effort where the OS does not guarantee completion.

## 1.0: production-ready supported companion

### Include conditionally

- production connection/sync reliability;
- polished capability-gated remote controls;
- reusable, model-aware Looks with verified fields and versioning;
- privacy/security hardening, diagnostics export, accessibility, performance;
- store readiness, support/rollback documentation, and declared platform
  matrix.

### 1.0 exit

Release evidence supports the advertised models/features; critical risks have
mitigations and owners; required CI, security, permission, accessibility,
dogfood, and store gates pass; human approves publication.

## 1.x candidates

Setups, advanced geotagging, community recipe discovery, cloud operations, and
broader camera support are explicitly later candidates. Any promotion requires
new evidence and dependency/risk review.
