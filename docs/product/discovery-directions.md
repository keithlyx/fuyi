# Three ways to choose a look

Research and prototype review, 2026-12-30. Android-first X-M5 owners who find recipes in social posts are the target. The common job is to choose a look, recover its settings and share a photo with credit. [Compare the designs](../../prototypes/recipe-discovery/compare.html).

## What informed the designs

Public product descriptions below are vendor evidence. No competitor app was installed or benchmarked.

| Reference                                                                                                                              | What the publisher describes                                             | Design decision                                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| [Halide](https://www.lux.camera/introducing-halide/) and [Mark III](https://www.lux.camera/halide-mark-iii/), iPhone                   | Gesture controls that behave like dials and a limited selection of looks | Give Finder one thumb scale and six frames. Always offer tap targets. The scale selects a photo and never changes camera settings. |
| [VSCO curation](https://www.vsco.co/features/curation), mobile                                                                         | Photographs selected for a collection by curators                        | Build an issue around one photographer. Let either image open its own credited recipe.                                             |
| [Darkroom Compare](https://darkroom.co/help/edit/compare), Apple platforms                                                             | Simultaneous original and edited views for comparing results             | Keep two independent examples visible and show only differing settings. The subject, scene and lighting also vary.                 |
| [Fuji X Weekly](https://fujixweekly.com/2024/05/31/introducing-discover-recipes-fuji-x-weekly-app-update/), Android and iOS            | Tapping a sample in a randomized grid opens a recipe                     | Retain the gallery as the baseline and shared search fallback. A grid alone is weak differentiation.                               |
| [Fujifilm X-M5 transfer guide](https://shopusa.fujifilm-x.com/discover/seamlessly-transfer-photos-from-x-m5-to-your-smartphone/), XApp | Transfer selected photographs to the phone                               | Leave transfer to the existing tool. Gallery plus screenshots or notes is the assumed low-effort alternative.                      |

## Ranked hypotheses for evaluation

1. **Finder**. Most promising first screen for the requested camera feel. Compare time and mistaken taps to save Blue Market Night against the original gallery. Rotate the target to avoid first-position bias. Drop the scale if people only use thumbnails and it pushes them below the fold.
2. **Proof**. Strongest reason to return when deciding between two setups. Ask which settings differ between Golden Hour Streets and Jade Shopfront. Compare omissions and time against switching between screenshots. Stop if people believe the images show a simulated change or accuracy fails to improve.
3. **Editions**. Strongest creator identity. Ask people to find a second recipe from Mira Vale and share the correct credit. Check whether more people finish without searching than with the grid. Skip recurring editorial work if it adds no discovery benefit.

For a fair walkthrough, rotate the order and use the same six generated images. Save Golden Hour Streets, open Share, choose Frame 2, confirm the credited recipe and download the JPEG. Check both sample link routes separately. Count wrong opens and record whether the user can explain the chosen recipe. Saves are isolated by concept. Test fresh browser profiles on repeat trials.

Browser observations establish interaction feasibility only. No preference, speed, demand, genuine creator credit, real link processing, camera connection or visual simulation has been validated. The owner has not selected a direction.
