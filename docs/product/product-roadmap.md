# Photo Notebook product roadmap

Desk research reviewed December 29, 2026. First customer hypothesis: an Android X-M5 photographer who iterates on JPEG recipes wants to reopen the exact settings behind a personal favorite before shooting in similar light.

## What competitors already cover

| Alternative                                                                                                      | Publicly documented                                                    | What we still need to observe                                                                         |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [FUJISTYLE](https://www.fujistyleapp.com/blog/fujistyle-recipe-creation-guide-import-save-and-fujifilm-recipes/) | Recipe organization and reading settings from suitable originals       | Whether a photographer can reopen the exact prior revision behind an old personal image after editing |
| [Filmsim Recipes](https://filmsimrecipes.com/app/)                                                               | Recipe browsing, saved recipes, photo workflows and camera integration | Whether personal photo attribution survives recipe edits and can be found from the lighting context   |
| [FUJIFILM XApp](https://www.fujifilm-x.com/en-us/products/software/xapp/)                                        | Transfer, diary-style Timeline and camera settings backup              | Whether old personal images, light and exact custom-setting history can be retrieved together         |
| Gallery plus notes                                                                                               | User-maintained flexible baseline                                      | Actual time to record, find and set the correct revision with the participant's normal method         |

Competitor rows describe public claims, with no hands-on benchmark. Exact historical recall is a hypothesis. Ask photographers to show the last time they reused a recipe in similar light and how they recovered the settings. Include an edited recipe and a missing or metadata-stripped photo in a later approved comparison.

## Ranked investments

| Rank | Investment                           | Why now and decision evidence                                                                                                                                                                                                                      |
| ---- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Choose the notebook home             | Compare photo-first and light-first on the same six images. Observe correct revision, time, backtracking and visual preference. The owner picks or asks for another iteration before production work.                                              |
| 2    | Build and streamline the chosen loop | One polished slice from opening the notebook through photo attribution and recall. Count entry plus recall effort. Keep revision accuracy, missing media recovery and accessible navigation as acceptance checks.                                  |
| 3    | Portable backup and restore          | Protect private settings and history before paid release. Prove versioned round-trip, corrupt input leaves data intact and missing gallery access has explicit relinking.                                                                          |
| 4    | Android walkthrough and pilot        | With separate consent, compare against usual workflow and closest viable app. Target 6/8 correct unaided, no worse error rate and 25% lower median total time. In the approved pilot, target 5/8 voluntary reuse within 14 days. Rework on a miss. |
| 5    | Android release and pricing          | Use actual repeat use to decide whether to test pricing. Resolve data protection, accessibility and physical device reliability before release.                                                                                                    |
| 6    | Direct wireless or USB-C             | Separate hypotheses and authorization per route. Compare with XApp plus picker. Advance only on a measured advantage and safe content handling.                                                                                                    |
| 7    | Native iOS                           | Retain shared logic today. Fund native work when Android reuse and iOS demand justify separate QA and support.                                                                                                                                     |

## Compare the concepts

Open [the clickable comparison](../../prototypes/photo-notebook/index.html). Try one direction from its home, then reset and switch. Repeat in the opposite order if doing a second pass.

- Imagine your next walk is in open shade. Find your favorite green shopfront photo and open the settings linked to it. The correct answer is **Quiet Chrome, Revision 2**, while Revision 3 is the latest.
- Try a second task starting with a photo you remember by appearance. Find the blue shutters in the same fixture and open their saved setup.
- Record seconds from home to settings, wrong choices, backtracks and which direction felt instinctive. Observe whether the old-versus-latest distinction is understood.
- The photos and settings are illustrative fixtures. This comparison informs design selection. It supplies no camera or pilot evidence.

Luna research and prioritization informed this recommendation. The executable queue remains in `tasks/xm5.json`.
