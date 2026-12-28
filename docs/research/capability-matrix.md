# X-M5 evidence ledger

See [source analysis](x-m5.md) for references. Vendor scope and proposed app scope are independent. UNKNOWN means unverified. A hardware result must identify its build, firmware and phone.

| Capability                               | Vendor status / evidence                         | Our app status / evidence | Missing proof                       |
| ---------------------------------------- | ------------------------------------------------ | ------------------------- | ----------------------------------- |
| Pair and hand off to Wi-Fi               | SUPPORTED / OFFICIAL (XApp)                      | UNKNOWN / UNKNOWN         | Authorized session and recovery     |
| Browse and copy JPEG                     | SUPPORTED / OFFICIAL (XApp)                      | UNKNOWN / UNKNOWN         | Direct list, byte comparison        |
| USB camera SDK on mobile                 | PARTIAL / OFFICIAL (Android USB)                 | UNKNOWN / UNKNOWN         | Terms, OS and body test             |
| Selected phone photo                     | UNKNOWN / UNKNOWN (camera irrelevant)            | UNKNOWN / UNKNOWN         | Picker import on each OS            |
| RAW and HEIF upload selection            | SUPPORTED / OFFICIAL                             | UNKNOWN / UNKNOWN         | Per-format transfer and decode      |
| Video via third-party wireless           | UNKNOWN / COMMUNITY-DOCUMENTED (generic library) | UNKNOWN / UNKNOWN         | Model-specific file and retry trial |
| Shutter and preview                      | SUPPORTED / OFFICIAL (vendor workflow)           | UNKNOWN / UNKNOWN         | Separate control authorization      |
| Manual film simulation selection         | SUPPORTED / OFFICIAL                             | UNKNOWN / UNKNOWN         | Dial-aware guide walkthrough        |
| Recipe slot read/write, wake and battery | UNKNOWN / UNKNOWN (third-party interface)        | UNKNOWN / UNKNOWN         | Independent tests per operation     |
| Power-off upload                         | PARTIAL / OFFICIAL (configured vendor workflow)  | UNKNOWN / UNKNOWN         | Sleep and interruption matrix       |
