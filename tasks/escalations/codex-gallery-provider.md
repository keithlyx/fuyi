# FUJI-IMPORT provider diagnosis

Two review cycles addressed grant coordination and stalled provider requests. The remaining finding is that an Android provider may ignore cancellation and occupy every bounded worker indefinitely. A timeout resolves the caller but cannot safely terminate a Java thread.

Narrow question for a separate Codex diagnosis agent — identify a practical Android isolation and recovery design that prevents one unresponsive provider from permanently disabling future gallery selection, while retaining bounded resources, private references and no copied originals. Keep scope within the approved gallery prototype.

Codex diagnosis recommended a private same-UID reader process with a watchdog, Binder death recovery and bounded preview pipes. The implementation compiled. Independent review identified a second-open dimension race in decoding and missing behavioral Android recovery tests. These need a bounded fix and test coverage before closure. Device execution remains separately authorized.
