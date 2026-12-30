# Recipe discovery and photo sharing

Owner-approved direction for a clickable Android-first design prototype. Recipe discovery and photo sharing lead the experience. The existing notebook can support saved recipes and photo attribution.

## The user journey

**Discover → Save recipe → Shoot → Share photo with the recipe.**

Discover opens with recipe search by name, look, simulation and X-M5 compatibility, plus an **Import link** action. Seed the catalogue with original recipes and creator-approved contributions. Keep creator credit and a link to the source next to the settings. Save recipes privately and open the existing manual checklist. Use **Share photo** to select a JPEG and optionally attach a recipe. Preview the photo or a simple recipe card before sending it through Android's share sheet. Preserve the original. Strip GPS from generated share copies and make attribution and settings sharing explicit. Private saves and photo export require no social account.

## What a link can do

| Input                                            | Result                                                                                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Registered creator post or recipe link           | Resolve to a recipe the creator explicitly associated with that URL. Keep the source and distinguish multiple recipes offered for one post.                  |
| TikTok or YouTube link without an approved match | Keep it as a source, let the photographer open the post and add a screenshot or settings text. Offer a catalogue match when the user supplies a recipe name. |
| User-supplied screenshot or settings text        | Extract explicitly shown values into an editable draft. Highlight missing, ambiguous or out-of-range values. Require confirmation before saving.             |
| Look-only footage                                | Offer clearly labeled similar recipes when the user chooses a look or gives a name. Exact settings are unknown without a source.                             |

An Android app can receive text shared from another app and send images via the system share sheet. Verify what the TikTok and YouTube apps actually send on the reference phone. Treat incoming URLs as untrusted. Start with recognized public URL formats, avoid arbitrary server-side fetches and keep private material out of logs. [Android receive guide](https://developer.android.com/develop/ui/compose/sharing/receive) · [Android send guide](https://developer.android.com/develop/ui/compose/sharing/send)

YouTube offers public title and description metadata. Its caption download endpoint requires caption-edit permission. Its API terms restrict deriving data from API data and downloading audiovisual content. Automatic description parsing needs a confirmed permitted route before it becomes a product dependency. [YouTube video resource](https://developers.google.com/youtube/data/reference/rest/v3/videos) · [Captions download](https://developers.google.com/youtube/data/reference/rest/v3/captions/download) · [Developer policies](https://developers.google.com/youtube/terms/developer-policies)

TikTok documents an embed player and a legacy embed endpoint it plans to deprecate. Display API access is user-authorized. An embed is useful as a reference, with no documented general-purpose transcript or frame extraction path established here. [TikTok embeds](https://developers.tiktok.com/docs/en/embed-videos) · [Display API](https://developers.tiktok.com/docs/en/display-api-get-started)

For screenshot drafts, benchmark on-device text recognition and a typed parser for signed values, white balance shifts, grain and model-specific settings. A permitted creator link can unlock one-tap imports independently of social platform metadata. [Android text recognition](https://developers.google.com/ml-kit/vision/text-recognition/v2/android)

## Competitive and build decisions

Fuji X Weekly already offers browse and filter. Simu documents screenshot import and Half Stop advertises Instagram link import with creator credit. The hypothesis to test is an Android-first flow from a creator's video to a usable X-M5 recipe and then to sharing a result with credit. The sources establish feature claims, with hands-on comparison outstanding. [Fuji X Weekly](https://fujixweekly.com/app/) · [Simu import](https://simurecipes.com/import) · [Half Stop](https://apps.apple.com/us/app/half-stop-film-recipes/id6818209979)

1. Prototype Discover, a shared-link outcome and a shareable photo with recipe card. Compare the exact three tasks against a browser bookmark, manual copying and ordinary gallery sharing.
2. Validate a small set of authorized samples that cover complete values, ambiguous values, missing values and links with multiple or no recipes. Track correction rate and time to a usable recipe. Set a zero-tolerance bar for silently invented settings.
3. Pilot with a small creator-approved library and track discovery to save, first photo shared with recipe, and repeat use. Expand platform integrations only where measured success justifies ongoing cost and authorization.

Hosted feeds, comments and profiles have separate product and moderation costs. First release scope is local sharing to destinations the user already uses. This is a proposal. The existing Android prototype and hardware gates retain their recorded status.
