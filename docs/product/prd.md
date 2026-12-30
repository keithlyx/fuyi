# X-M5 companion · proposed Android alpha

## The next shoot

An X-M5 owner who changes a recipe between walks wants to repeat the better result. Starting from a lighting condition or recipe, retrieve two personal examples, see which recorded settings differ, and choose the revision to reuse. The [business case](business.md) defines the validation gate.

1. Save a named recipe offline. Record simulation, white balance, shift and optional settings manually. Preserve unknown values. Editing creates an immutable revision. Allow corrections to attribution without rewriting prior settings.
2. Select a JPEG in the system picker. Confirm the revision used or leave it unassigned. Optionally add light and a short observation. Save a reference and metadata only. An existing photo plus revision pair opens the existing entry. Never silently match by name or timestamp.
3. Filter by light, select two examples and show the field changes alongside them. For example, an owner might prefer revision two in open shade. Show unknown settings explicitly and warn that lighting or exposure can differ. Never infer causality or automatic camera state.
4. Mark the preferred revision for that light and reopen its manual checklist offline. Remind users of the X-M5 simulation dial C when relying on menu choices. No camera write. Support screen readers, text scaling and non-colour change markers.
5. If access disappears, retain settings and notes, explain the missing image, and offer explicit relink or unlink. Show a preview before relinking. Removing the last reference releases spare access where possible and never removes the gallery original.

## Acceptance

On the reference Android phone, test offline with local photos, cancellation, revocation, restart, edited and missing media, cloud-only items offline, same-name files and ten repeated selections. Require zero source mutations, retained full-resolution copies, duplicate identical links or unintended network requests by the app. Fail closed on unavailable access. The picker provider may independently require network access. Test the shared contract with a simulated iOS adapter. Real iOS support requires separate build and device evidence.

Only after repeat use is demonstrated, compare direct wireless and USB-C separately against XApp plus picker. Defer automatic sync, shutter, video, camera settings writes, public recipes, AI suggestions and other bodies until they outperform existing alternatives for a specific job.
