# fastlane folder (Claude writes it from the answers)

`store/fastlane/Fastfile` (copied from this skill's `assets/Fastfile`) reads `store/fastlane/<slug>/settings.json`.
Delete the old `store/fastlane/<slug>/` before rewriting it.
Each text file is UTF-8, one trailing newline. Check the length limits first and ask the user if a text is too long:

| Limit | Fields |
|---|---|
| 30 | app_name, ios_subtitle |
| 80 | play_short |
| 100 | ios_keywords |
| 170 | ios_promo |
| 4000 | ios_description, play_full, review_notes |

Required: app_name, bundle_id, package_name, ios_description, ios_keywords, support_url, privacy_url.

## Layout

```
store/fastlane/<slug>/
  settings.json
  ios_metadata/
    copyright.txt                         copyright
    primary_category.txt                  ios_category as an ASC code (table below)
    secondary_category.txt                ios_category_2 as an ASC code
    <asc-locale>/name.txt (state ios_name, else app_name) subtitle.txt promotional_text.txt description.txt keywords.txt
             support_url.txt marketing_url.txt privacy_url.txt      (skip empty answers)
    review_information/first_name.txt last_name.txt phone_number.txt email_address.txt notes.txt
                       demo_required.txt ("false")
  ios_screenshots/<asc-locale>/*.png         from assets_dir/ios/<device>/*.png, prefixed "<device>_"
  play_metadata/<play-locale>/title.txt short_description.txt full_description.txt (play_full, else ios_description)
  play_metadata/<play-locale>/images/icon.png              assets_dir/play/icon_512.png
                              featureGraphic.png     assets_dir/play/feature_1024x500.png
                              phoneScreenshots/*.png assets_dir/play/phone/*.png
```

- review_name: the first word goes to last_name and the rest to first_name. A single word goes to first_name.
- iPhone screenshots: the required slot is 6.1"/6.3" (2622×1206). If `assets_dir/ios/iphone_6.3` is missing,
  also save copies of the iPhone shots resized to 2622×1206 with prefix `iphone_6.3_`, keeping their
  orientation. Use a short Python/PIL snippet run from the scratchpad.

## settings.json

```json
{
  "app_identifier": "<bundle_id>", "package_name": "<package_name>",
  "ios_metadata": "<abs path>/ios_metadata", "play_metadata": "<abs path>/play_metadata",
  "ios_screenshots": "<abs path or null>", "play_images": "<abs path to images or null>",
  "ipa": null, "aab": null,
  "play_track": <play_first_track: Internal testing → "internal", Closed testing → "alpha", Production → "production">,
  "play_release_status": "draft",
  "submit_for_review": false,
  "uses_encryption": <ios_encryption == "Yes">,
  "automatic_release": <ios_release == "Automatic release">
}
```

`play_release_status` stays `"draft"` until the app has been published once: Play rejects any other status
for a new app ("Only releases with status draft may be created on draft app").

## ASC category codes

| Category | Code |
|---|---|
| Games | GAMES |
| Education | EDUCATION |
| Entertainment | ENTERTAINMENT |
| Utilities | UTILITIES |
| Productivity | PRODUCTIVITY |
| Lifestyle | LIFESTYLE |
| Health & Fitness | HEALTH_AND_FITNESS |
| Music | MUSIC |
| Photo & Video | PHOTO_AND_VIDEO |
| Social Networking | SOCIAL_NETWORKING |
| Travel | TRAVEL |
| News | NEWS |
| Business | BUSINESS |
| Finance | FINANCE |
| Reference | REFERENCE |
| Books | BOOKS |
| Medical | MEDICAL |
| Navigation | NAVIGATION |
| Weather | WEATHER |
| Sports | SPORTS |
| Food & Drink | FOOD_AND_DRINK |
| Shopping | SHOPPING |
| Graphics & Design | GRAPHICS_AND_DESIGN |
| Developer Tools | DEVELOPER_TOOLS |
| Magazines & Newspapers | MAGAZINES_AND_NEWSPAPERS |
| Stickers | STICKERS |
