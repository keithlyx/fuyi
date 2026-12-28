# X-M5 feasibility and market notes

## What is possible today?

The [X-M5 phone manual](https://fujifilm-dsc.com/en/manual/x-m5/connections/usage_smartphone_app/) describes Bluetooth pairing, wireless LAN for copying, remote preview/control, automatic upload and USB with XApp. USB instructions use communication on, power supply off and USB card reader. The [network menu](https://app.fujifilm-dsc.com/en/manual/x-m5/connections/network_usb_menu/index.html) separates card reader, tether and backup modes. Fixed USB tether can leave captures off the card by default. Avoid it in the first trials.

The camera lets owners select JPEG, RAW and HEIF for upload. Smartphone resize can compress L images without changing the card. A phone image could be a derivative. Comparison needs dimensions, byte length and ideally a local byte comparison against the card. Neither same filename nor same dimensions proves identity. Test RAF as an opaque file later, with no conversion promise. Video needs separate size, duration, storage, interruption and codec checks.

[Firmware history](https://www.fujifilm-x.com/global/support/download/firmware/cameras/x-m5/) documents security and pairing changes at 1.20 and later changes at 1.30. Record the actual installed version and app version. Do not assume older wireless instructions apply, request a downgrade or change firmware for a test.

[Fujifilm's SDK page](https://www.fujifilm-x.com/global/camera-control-sdk/) lists X-M5, image transfer and basic controls. The published Android 11–15 entries are USB only. iOS is absent from the list reviewed. No public cross-platform wireless SDK route established. Fujifilm warns individual users that connecting or controlling via SDK will void the limited product warranty. Confirm local terms and distribution rights with Fujifilm before considering use. No SDK download, EULA acceptance or camera connection. The warning is specific to SDK use. Its legal effect is outside this research.

[libfuji](https://github.com/petabyt/libfuji) describes wireless image/video download, BLE and USB. Repository marked MIT. README only, no code reused. Treat PTP/IP and vendor extensions as research leads. Neither a working X-M5 session on the owner's firmware nor a supported third-party API is established. Require version-specific compatibility, dependency licence and security review before considering any integration. No credential extraction, pairing bypass or writes. Desktop tether success would not settle mobile support.

## Alternatives and evidence strength

- [XApp reviews](https://apps.apple.com/us/app/fujifilm-xapp/id1586089681?platform=iphone&see-all=reviews) include both reliable use and connection loss during transfer on other bodies. Anecdotal and selection-biased. Benchmark one-photo time, prompts, recovery and fidelity against XApp on the same phone before claiming an improvement.
- [FujiStyle](https://apps.apple.com/us/app/fujistyle-film-recipes-frame/id6504739559) advertises recipes and mentions X-M5 in release notes. [Community for Fuji](https://apps.apple.com/pg/app/community-for-fuji/id6798434965) advertises slot operations on selected cameras. These are developer claims. Neither proves write access for our app. A catalogue alone offers weak differentiation.
- [Dial documentation](https://app.fujifilm-dsc.com/en/manual/x-m5/about_this_camera/parts/) distinguishes FS positions from C. Menu/custom simulation choices depend on C. Test with a deliberately different dial position. A camera simulation is only one ingredient of a recipe. Do not infer a full recipe from a JPEG or redistribute third-party recipes.

## Mobile constraints

[Android Photo Picker](https://developer.android.com/training/data-storage/shared/photo-picker) and [Apple Photos picker](https://developer.apple.com/videos/play/wwdc2021/10046/) support selected-media access. Test cancellation, cloud-only assets offline, limited access, transcoding and temporary URLs. Copy only on consent. Test Android fallback on older supported OS versions. OS import does not establish direct camera access.

For a later wireless spike, [Android peer network requests](https://developer.android.com/develop/connectivity/wifi/wifi-bootstrap) require handling user decisions and network lifetime. Scope traffic to the returned network. Check OS-specific nearby Wi-Fi and Bluetooth permissions. On iOS test [local network privacy](https://developer.apple.com/documentation/technotes/tn3179-understanding-local-network-privacy), app foreground permission timing and Wi-Fi join approval separately. Denial must leave local features usable. Never promise unattended background transfer.

## Decision

Pursue a foreground, owner-selected JPEG plus manual recipe workflow while investigating read-only direct access independently. Revisit priority if direct wireless is the owner's essential outcome. In that case prove it first or stop. No hardware evidence exists yet.
