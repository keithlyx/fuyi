# Notebook feature map

Use this map to find the implementation and its automated checks. The tests use
synthetic data. Runtime navigation requires a separately authorized emulator.

| Feature     | User route                                                              | Implementation                                                                              | Tests                                                              |
| ----------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Recipes     | Recipes → New recipe → save → open revision or checklist                | `App.tsx`, `src/recipes/`, `src/storage/`                                                   | `__tests__/recipeEditor.test.tsx`, `__tests__/recipeStore.test.ts` |
| Field notes | Field notes → add a JPEG → confirm attribution → reopen revision        | `src/gallery/GalleryNotebook.tsx`, `src/gallery/gallery.ts`, `src/gallery/nativeGallery.ts` | `__tests__/galleryNotebook.test.tsx`, `__tests__/gallery.test.ts`  |
| Compare     | Field notes → Compare examples → choose two linked examples and a light | `src/compare/CompareNotebook.tsx`, `src/compare/domain.ts`                                  | `__tests__/compare.test.tsx`                                       |

Run `npm run check:architecture` for import boundaries and their negative
fixtures. Run `npm run test:ci -- --runInBand` for the Jest suite.

## Android navigation smoke

On Windows, after authorizing an emulator session, replace the example serial
with the intended emulator serial. Keep the emulator screen awake and unlocked
throughout the run. The runner does not wake or unlock the screen.

```powershell
./scripts/android-smoke.ps1 -Command doctor -Serial emulator-5554
./scripts/android-smoke.ps1 -Command smoke -Serial emulator-5554
```

The smoke command checks the installed APK hash against the current debug APK,
launches the app and navigates Recipes → New recipe → Back → Field notes →
Recipes. Add `-Install` to install the selected APK with data retained. Use
`-Apk` and `-Adb` to specify paths. Add `-Screenshot <new-file.png>` to save
the final screen to a new file. Screenshots can contain private content.
Hierarchy XML is held in memory. Start with the app on Recipes without an open
dialog or draft. The runner does not clear data or uninstall packages.

This smoke covers navigation only. Gallery access, persistence, comparisons,
physical devices and camera transports require their own evidence. Record the
APK hash and emulator details with any observed result.
