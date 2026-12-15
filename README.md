# store-first-launch

A Claude Code plugin for the first release of a new app on the App Store and Google Play.

Some first-launch work can only be done in the web consoles: creating the app records, the Play "App content"
declarations, App Store age rating, App Privacy, pricing and availability. Claude in Chrome fills those pages
from a questionnaire you answer once. fastlane uploads everything the store APIs can handle: text, screenshots
and builds.

## What it does

| Step | Who |
|---|---|
| Answer the questionnaire (108 questions, one page) | You |
| Log in to App Store Connect and Play Console in Chrome | You |
| Create the app on App Store Connect and Google Play | Claude in Chrome |
| Play app content: privacy policy, ads, app access, advertising ID, government, financial, health, trader status, content rating (IARC), target audience, data safety, store settings | Claude in Chrome |
| App Store Connect: categories, age rating, App Privacy, pricing and availability, release type | Claude in Chrome |
| Write the fastlane metadata folder from your answers | Claude |
| Upload store text, screenshots and builds | fastlane (you run it) |

For each page, Claude reads what is already there. A page that already matches your answers is skipped, so it
is safe to run again. At the end you get a table of page → status, and every open question comes back to you in
one message.

## Requirements

- [Claude Code](https://claude.com/claude-code).
- The [Claude in Chrome](https://claude.com/chrome) extension, connected to Claude Code.
- An Apple Developer account and a Google Play developer account, with agreements, tax and banking already set
  up.
- For the upload step:
  - Ruby and [fastlane](https://docs.fastlane.tools/).
  - An App Store Connect API key: App Store Connect → Users and Access → Integrations.
  - A Google Play service account JSON key, with the service account invited in Play Console.

## Install

As a plugin, inside Claude Code:

```
/plugin marketplace add walush2023/claude-store-first-launch
/plugin install store-first-launch@store-first-launch
```

Or as a plain skill: copy `plugins/store-first-launch/skills/store-first-launch/` to `~/.claude/skills/`.

## Use

1. In your app's project, ask Claude: "prepare the store questionnaire".
   Claude copies the questionnaire to `store/questionnaire.html`.
2. Open `store/questionnaire.html` in a browser and answer the questions.
   - Answers are saved in the browser while you work.
   - Red boxes mark missing answers.
   - Press **Save as JSON** and put the file in `store/forms/<slug>.json`.
   - [`example.json`](plugins/store-first-launch/skills/store-first-launch/assets/example.json) shows a
     complete set of answers for a fictional app.
3. Log in to App Store Connect and Play Console in the Chrome that Claude in Chrome controls.
4. Ask Claude: "launch the app from store/forms/<slug>.json".
5. Set the key variables, then run the two upload commands Claude gives you from `store/`:

   ```
   ASC_KEY_ID=...  ASC_ISSUER_ID=...  ASC_KEY_PATH=/path/AuthKey.p8  PLAY_JSON_KEY=/path/play.json
   fastlane ios upload slug:<slug>
   fastlane android upload slug:<slug>
   ```

   The Play upload goes to the internal track as a draft. The iOS upload does not submit for review.

Files Claude writes in your project:

```
store/
  questionnaire.html     the questionnaire
  forms/<slug>.json      your answers
  state/<slug>.json      App Store and Play app ids
  fastlane/Fastfile      upload lanes
  fastlane/<slug>/       metadata, screenshots, settings.json
  fill-log-<slug>.md     what was filled on each run
```

`store/state/` and `store/fastlane/<slug>/` hold your account ids. Keep them out of a public repo.

## Safety

- You log in yourself. Claude never types passwords, demo-account credentials or payment details, and never
  creates API keys.
- Legal statements are made only when your questionnaire answer is **Agree**. This covers Play's developer
  policies, the IARC terms, the children's-law guarantee and publishing App Privacy. Otherwise that page stays
  a draft and Claude asks you.
- Claude never guesses a missing answer.
- Claude checks the app list before pressing Create, so it does not make duplicate apps.

## Languages

- The questionnaire has a language picker (English, Traditional Chinese). Answers are always saved with the
  English option text, so one answers file works with every console language.
- The consoles follow your account's language. For an English or Traditional Chinese (zh-TW) console, Claude
  uses known labels (`assets/i18n/zh-Hant.json`); for other languages it matches labels by meaning.
- Store listing locales: English, Traditional Chinese, Simplified Chinese, Japanese.
- To add a language, copy `assets/i18n/zh-Hant.json` to `assets/i18n/<lang>.json`, translate `ui` and
  `console`, and run `node assets/make_template.js`; it reports any untranslated text.

## Limits

- The page notes in `references/pages.md` describe the consoles as of December 2026. When Apple or Google
  change a page, Claude reads the new page and follows its meaning. The notes may then need an update; pull
  requests are welcome.
- The App Store Connect App Compliance (EU DSA) page has no step-by-step notes yet.
- Data safety and App Privacy are fully described for apps that collect no data. If your app collects data,
  Claude answers per data type from your questionnaire table, with less guidance.

## Repository layout

```
.claude-plugin/marketplace.json
plugins/store-first-launch/
  .claude-plugin/plugin.json
  skills/store-first-launch/
    SKILL.md                 workflow and rules
    references/pages.md      each console page: URL, answer keys, quirks
    references/helpers.js    page helpers: compact page summary, Material controls, country lists
    references/fastlane.md   fastlane folder layout, limits, category codes
    assets/questionnaire.html
    assets/i18n/zh-Hant.json Traditional Chinese questionnaire text and zh-TW console labels
    assets/template.json     blank answers (generated by assets/make_template.js)
    assets/example.json      complete example answers
    assets/Fastfile
```

## License

MIT
