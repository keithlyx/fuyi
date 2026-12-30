# Gallery reader isolation checks

These checks require an explicitly authorized Android test session. They have
not been run. Use disposable media and a test-only provider in a separate test
app. Keep source images and provider identifiers out of logs.

The debug instrumentation APK includes a local, test-only provider and a
runner covering a changing provider, oversized input, watchdog termination and
recovery. Compile with `:app:compileDebugAndroidTestJavaWithJavac` from
`android`. With separate device authorization, install the debug app and test
APK and run `adb shell am instrument -w
com.ricohgrcompanion.xm5.debug.test/com.ricohgrcompanion.GalleryIsolationInstrumentation`.
The runner reports its result in the instrumentation output. It does not use
gallery originals or require network access.

1. Select a local JPEG, confirm and restart. Verify the link resolves, the
   original remains unchanged and no full-size copy is retained.
2. Configure the test provider to stall while opening, reading, and returning
   EXIF data in separate runs. Confirm the request fails within the watchdog
   and client deadline, the `:gallery` process exits, and the main process and
   its saved notes remain usable.
3. Restore the provider and select another JPEG. Confirm a fresh reader process
   handles it without restarting the app. Repeat after killing the reader
   during pipe transfer and during preview generation.
4. Cancel, background and resume during each stage. Confirm no stale preview
   appears, no grant is acquired before confirmation, and the next selection
   works. Exercise repeated requests and confirm bounded outstanding work.
5. Revoke access and reselect the same item. Check duplicate restoration,
   explicit relink, failed-save cleanup and unlink of the last reference.
   Check that grants are managed in the main process and no gallery originals
   are written by the app.
6. Test both the system picker and the document fallback, local and cloud-only
   items offline, and large rotated JPEGs. Record Android version, device,
   build, timings and redacted outcomes. Classify provider or device failures
   separately from app failures.
