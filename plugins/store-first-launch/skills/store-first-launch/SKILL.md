---
name: store-first-launch
description: Create a new app on App Store Connect and Google Play Console and fill every first-launch form that only the web consoles accept, with Claude in Chrome reading each page and filling it from a questionnaire answers JSON. Claude also writes the fastlane metadata folder for store text, screenshots and builds. Use when the user asks to put a new app on the stores, create the store records, fill the first-launch / app-content forms, or get the store questionnaire.
---

# Store first launch (Claude in Chrome + fastlane)

Claude does every step itself: read the answers JSON, open each console page in the user's Chrome, read the
page, fill it, save, check. Files named below as `assets/…` or `references/…` are in this skill's folder.

## Project files (in the user's current project)

```
store/
  questionnaire.html       copy of assets/questionnaire.html (first use)
  forms/<slug>.json        answers exported from the questionnaire
  state/<slug>.json        {"ids": {"apple_app_id", "google_developer_id", "google_app_id"}}
  fastlane/Fastfile        copy of assets/Fastfile (first use)
  fastlane/<slug>/         written by Claude (references/fastlane.md)
  fill-log-<slug>.md       short log per run
```

**First use, no answers yet:**
1. Copy `assets/questionnaire.html` to `store/` and tell the user to open it in a browser, fill it in and
   save the JSON to `store/forms/`.
2. Alternative: fill a copy of `assets/template.json` with the user in chat. Every question has `answer: null`
   until the user gives it.

## Inputs

- Answers JSON: `"format": "store-first-launch-questionnaire/1"`, `answers: [{id, answer, ...}]`. Read it once
  into a key → answer map. An answers file in another language (e.g. an older Chinese export) works the same
  way: read each answer by meaning. `assets/example.json` shows a complete file.
- `language` maps to the store locale codes:

  | language | ASC | Play |
  |---|---|---|
  | Traditional Chinese | zh-Hant | zh-TW |
  | Simplified Chinese | zh-Hans | zh-CN |
  | English | en-US | en-US |
  | Japanese | ja | ja-JP |

## Rules

- **Answers**
  - Never invent an answer.
  - A missing or unclear answer: skip that page, keep it as a draft, collect the question, and ask the user
    once at the end.
  - Answers a page asks for later (e.g. `play_ai_assets`) are used when the page shows the question.
- **Legal statements** (`consent_*`): tick or press them only when the answer is `Agree` (or `Yes`).
  Otherwise stop on that page and report `needs_answer <key>`.
- **Login and keys**
  - The user logs in. On a login page (`accounts.google`, `idmsa.apple`, `/login`), stop and ask them to log in.
  - Never type passwords or demo-account credentials.
  - Never create or download API keys.
- **No duplicates**
  - Before filling, read the page. If it already matches the answers, mark it `unchanged` and move on.
  - Never press create twice; check the app list first.

## How to work fast

1. Load the Chrome tools in one ToolSearch call: tabs_context_mcp, tabs_create_mcp, navigate, get_page_text,
   find, form_input, computer, javascript_tool, browser_batch, tabs_close_mcp. Open one new tab and keep it.
2. For each page, send one `browser_batch`: `navigate`, then `get_page_text` (or `find` for the controls you
   need). Send a second batch with the clicks, `form_input` calls or a short `javascript_tool` snippet, then
   save and read the result.
3. For Play Material controls, or many fields at once, paste `references/helpers.js` at the top of a
   `javascript_tool` call. Wrap everything in `await (async () => { ... })();`.
4. Take screenshots only when something is unclear or failed. Do not re-read the page after a save message
   appears.
5. After each page, note its status: saved, unchanged, created, needs_answer or manual (with the reason).

## Order

Page-by-page URLs, answer keys and known quirks are in `references/pages.md`. Labels are the English console
wording; for a console in another language, match by meaning.

1. Apple: register the Bundle ID if it is missing, create the ASC app, then write `apple_app_id` to state.
2. Play: create the app, then write `google_developer_id` and `google_app_id` to state (both are in the URL).
3. Play app content:
   - privacy policy, ads, app access, ad ID, government, finance, health, trader
   - content rating
   - target audience, then data safety (it needs target audience first)
   - store settings
4. ASC: App info (categories, age rating), App Privacy, price and availability, App compliance, version 1.0
   release type.
5. Write `store/fastlane/<slug>/` (`references/fastlane.md`) and tell the user the upload commands.
6. Report a table of page → status, and ask all open questions in one message.
7. Append a short entry to `store/fill-log-<slug>.md`.

## fastlane (not the browser)

fastlane uploads store text, URLs, review contact, screenshots, icon, feature graphic and builds. It needs
Ruby + fastlane and the user's own keys:

| Variable | Where the user gets it |
|---|---|
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_PATH` | App Store Connect → Users and Access → Integrations |
| `PLAY_JSON_KEY` | Google Cloud service account, invited in Play Console |

Run from `store/`:

    fastlane ios upload slug:<slug>
    fastlane android upload slug:<slug>
