# Console pages

`PLAY` = `https://play.google.com/console/u/0/developers/{google_developer_id}/app/{google_app_id}/`
`ASC` = `https://appstoreconnect.apple.com/apps/{apple_app_id}/distribution/`

The consoles follow the account language. Labels below are the English UI; zh-TW labels are in
`assets/i18n/zh-Hant.json` (`console` for buttons and pages, `ui` for answer texts). The helpers accept both:
`H.press(["Save", "儲存"])`. Material icons put words like `check_circle` into innerText; `H.txt` drops them.

## Create apps

**Register Bundle ID** (only when it is missing from the ASC New App dialog list):
developer.apple.com/account/resources/identifiers/add/bundleId → App IDs → Continue → App → Continue →
Description = `app_name`, Bundle ID Explicit = `bundle_id` → Continue → Register.

**ASC create** (`https://appstoreconnect.apple.com/apps`; keys app_name, bundle_id, sku, language)
- If the app list already shows `app_name`, the app exists. Take the Apple ID from that app's URL.
- Open the dialog: click the `[aria-label="New App"]` + button, then the menu entry. The entry is
  `<li role=menuitem><button>`, and only the inner button reacts to click().
- Dialog field ids:
  - `platformsById.IOS`: click its label
  - `name`
  - `primaryLocale`: select, e.g. `en-US`, `zh-Hant`
  - `bundleId`: select; wait until "Loading" is gone
  - `sku`
  - `userAccessFull`
- If the bundle id is not in the list, cancel and register it first.
- Press Create. The URL `apps/<id>/` gives `apple_app_id`.
- **Name taken**: an error under the name field (en "already being used", zh-TW "已被使用"). Replace `name`
  with the next entry of `ios_name_alts` and press Create again; keep the other fields. Write the name that
  worked to state `ios_name`. All taken: cancel, report `needs_answer ios_name_alts`, continue with Play.

**Play create** (`https://play.google.com/console/u/0/developers/{dev}/create-new-app`; keys app_name,
package_name, app_or_game, price, consent_play_create)
- Fields have stable `debug-id`s:
  - `app-name-input`
  - `app-package-name-input`: press Check availability and wait for "available"
  - `app-radio` / `game-radio`
  - `free-radio` / `paid-radio`
  - `guidelines-checkbox`, `export-laws-checkbox`: tick only if consent_play_create is Agree
- Check the default language.
- Press Create app. The URL `app/<id>` gives `google_app_id`.

## Play app content (`PLAY + app-content/...`)

| Page | Path | Keys | How |
|---|---|---|---|
| Privacy policy | privacy-policy | privacy_url | one URL input → Save |
| Ads | ads-declaration | play_ads | radio by answer text → Save |
| App access | testing-credentials | play_restricted, play_access_note | radio; if restricted, add instructions (the user types any credentials) |
| Advertising ID | ad-id-declaration | play_adid, play_adid_purposes | radio (+ purposes) |
| Government apps | government-apps | play_gov | radio |
| Financial features | finance | play_finance (list) | checkboxes → Next → Save |
| Health | health | play_health (list) | checkboxes → Next → Save |
| Trader status | trader-status | play_trader | radio |
| Content rating | content-rating-overview | iarc_*, consent_iarc_terms | see below |
| Target audience and content | target-audience-content | audience_ages, audience_appeal, consent_kids_law | see below |
| Data safety | data-privacy-security | ds_* | see below |

Save stays disabled when nothing changed, which means the page is `unchanged`. After saving, check
`[role=alert]` for errors.

**Content rating**
- "IARC status … Completed" means `unchanged`. To change answers, use Start new questionnaire.
- Start questionnaire needs consent_iarc_terms.
- Fill the email (iarc_email) and pick the category (iarc_type).
- Tick the IARC terms checkbox → Next.
- Question sections are collapsed. Open each `[aria-expanded=false]` heading, then answer every
  `material-radio-group` from `iarc_*`.
- Next stays disabled until Save is pressed.
- The summary shows the ratings (ESRB, PEGI, …) → Save.

**Target audience**
- Age checkboxes: tick those in audience_ages, untick the others.
- Ages under 13 open a confirmation dialog (OK). The page then asks for the children's-law guarantee
  (consent_kids_law).
- Without ages under 13 it may ask whether the listing could appeal to children (audience_appeal).
- Next → summary → Save.

**Data safety**
- Data safety asks you to finish Target audience first, so do that page before this one.
- With ds_collect = No: overview → Next → "Does your app collect or share…" No → Next (jumps to the preview)
  → Save.
- With data collected: answer per `ds_types` (types, collected/shared, ephemeral, required/optional,
  purposes), plus ds_encrypted, ds_accounts, ds_delete_url and ds_partial_delete.

**Countries / regions** (`PLAY + tracks/production`, tab Countries / regions; play_regions, play_regions_list)
- "N countries / regions" with the expected N means `unchanged`.
- Add countries / regions → in the dialog `H.regions()` for all, or `H.regions({only: play_regions_list})` →
  Add / Save. Play has no mainland China, so "All" needs no exclusion.

**Store settings** (`PLAY + store-settings`; play_category, contact_email, contact_website, external_marketing)
- The first Edit is the category: `H.choose` the app/game dropdown, then the category dropdown.
- The second Edit is the contact details.
- The store listing save asks whether images are AI-generated (play_ai_assets). With fastlane uploading the
  listing, this may show up on the Publishing overview instead.

## App Store Connect

**App Information** (`ASC + info`; ios_category, ios_category_2)
- Selects `#primaryCategory` and `#secondaryCategory`, matched by option text → Save.
- ASC enables Save right after load, so compare the values first.

**Content Rights** (same page; ios_content_rights)
- "Set Up Content Rights Information" → pick the answer → Done → Save. A stated answer under the heading
  means `unchanged`. App Review is blocked until this is set.

**Age Rating** (same page; age_*, age_override)
- The Age Rating section loads about 8 s late, so wait for it.
- A value like `4+` under the heading means `unchanged`.
- Otherwise use the Edit / Set Up button inside that section (not the page's other Edit buttons). In the
  dialog, answer the radio groups from `age_*`, step through Next, then Save.

**App Privacy** (`ASC + privacy`; privacy_url, ios_privacy_choices_url, ios_collect, ios_types,
consent_ios_privacy_publish)
- The policy URL is behind Edit, in `#privacyPolicyUrl` → Save.
- Get Started → "No, we do not collect data from this app" (or answer per ios_types) → Save.
- Publish opens a confirmation dialog. Pressing its Publish states that the answers are accurate, so it needs
  consent_ios_privacy_publish.
- Done when the page shows "Published …".

**Pricing and Availability** (`ASC + pricing`; price, ios_regions, ios_regions_list)
- Current Price plus "N countries or regions" means `unchanged`. A free app shows no "Free" text.
- Price: Add Pricing → base country United States → price $0.00 (free) → Next → Next → Confirm.
- Availability: Set Availability → specific countries or regions → in the dialog one
  `H.regions({exclude: ["China mainland", "中國大陸"]})` (per ios_regions; `{only: [...]}` for Specific)
  → Next → Confirm → Save. Check the returned count (about 174 of 175 for "All except mainland China").
- The dropdowns are custom: `H.choose`, or `find` refs and clicks, not JS values.

**App Compliance** (`https://appstoreconnect.apple.com/apps/{apple}/distribution/app-compliance`;
ios_dsa_trader, ios_china)
- Set the EU DSA trader status from the answer.
- Leave the China items alone when ios_china is "Not available in mainland China".

**Version 1.0** (`ASC + ios/version/inflight`; ios_release)
- Untick `#appStoreReviewDetails_demoAccountRequired` unless a demo account is needed. The user types demo
  credentials.
- Release radio `#MANUAL` when ios_release is Manual release → Save.
- If the page never finishes loading (spinner after 20 s), navigate to the URL again once; then mark `manual`.
- Text, screenshots and review contact come from fastlane.
