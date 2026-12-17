# AGENTS.md

Project instructions for coding agents working in tradecalc.

## Current state (verify before assuming)

- Static app is present: `index.html`, `about.html`, `tools/*.html` (4 calculators),
  `legal/*.html` (3 pages), `assets/css/app.css`, `assets/js/*.js`, `data/instruments.json`,
  `sitemap.xml`, `robots.txt`, `ads.txt`, plus the planning Markdown docs.
- Still **no** `package.json`, no test runner, no linter, no build step, no git repository.
- `system_architecture_client_side_state.md` is a *design* doc: it lists `README.md`,
  `ARCHITECTURE.md`, `CONTRIBUTING.md`, `LICENSE` which do not exist.

## Architecture

- Static web pages, one HTML page per calculator (`tools/*.html`), no backend, no auth.
- `assets/js/core-math.js`: pure functions, exported on `window.TCOMath` and via CommonJS
  (`require('./assets/js/core-math.js')` in Node). Invalid input returns `null`.
  - Position size: `StandardLot = (Balance * Risk% / 100) / (StopLossPips * PipValuePerLot)`.
  - Liquidation (isolated): Long `P * (1 - 1/Leverage + MMR)`, Short `P * (1 + 1/Leverage - MMR)`.
  - Break-even win rate: `1 / (1 + RewardRatio) * 100`.
  - Also: `cryptoPosition`, `roePercent`, `riskReward`, `projectBalance`, `drawdownRecovery`.
- `assets/js/state-manager.js` (`TCOState`): browser-only state. `localStorage` key
  `tco_v1_state` (language, preferences: symbol, balance, riskPercent, stopLossPips, pipValue,
  currency `USD|IDR`, usdIdrRate; max 5 FIFO history entries). URL query params override
  storage for shareable setups (`?sym=XAUUSD&bal=5000&risk=1&sl=25&cur=IDR&rate=16000`).
- `assets/js/sessions-clock.js` (`TCOSessions`): session/Killzone status from UTC date,
  fixed UTC schedules (no DST), weekend closure. Sydney 21:00–06:00, Tokyo 00:00–09:00,
  London 07:00–16:00, New York 12:00–21:00; London/New York overlap 12:00–16:00.
- `assets/js/i18n.js` (`TCOI18n`): EN/ID dictionaries, EN default, `setLang`, `onChange`;
  applies `data-i18n` (text), `data-i18n-html`, `data-i18n-content/placeholder/aria/title`.
- `assets/js/app.js`: shared UI glue per `body[data-page]` (position, liquidation, rr,
  sessions); loads instruments with a URL resolved from the script location.
  - Position page fills `#instrument` (27 pairs in 5 optgroups, crypto included) and converts
    pip value USD to IDR with the editable `#usd-idr` rate when `#currency` is IDR.
  - Liquidation page fills `#liq-instrument` with crypto pairs; picking a pair fills
    `samplePrice` into `#liq-entry`.
- `data/instruments.json`: static instrument config (`symbol`, `name`, `name_id`, `category`,
  `contractSize`, `pipSize`, `pipValuePerLot`, `decimalPlaces`; crypto also has `samplePrice`).
  Categories: `metals`, `forex`, `indices`, `crypto`, `energy`.
- No server, no database, no auth, no user data sent off-device. Donation link
  `https://sociabuzz.com/afliandraa/tribe` appears in every footer plus home/about/sidebar panels.

## How to run and test

- No test runner, linter or build step. `node --check assets/js/*.js` for syntax.
- Preview locally (needed for `fetch` of `data/instruments.json`; `file://` fails):
  `python3 -m http.server 8000 --bind 127.0.0.1` then open `http://127.0.0.1:8000/`.
  `npx serve .` downloads a package; prefer Python or the built-in preview.
- Quick formula check: `node -e "console.log(require('./assets/js/core-math.js').positionSize(10000,1,25,10))"`
  (expect `standardLots: 0.4`).
- Dictionary parity check (common failure: raw key text shown on page): load `assets/js/i18n.js`
  in Node, compare `dictionaries.en` and `dictionaries.id` keys, and verify every
  `data-i18n*` key in the HTML exists in both.
- Manual/browser check: phone (390px) and desktop (1280px+), no horizontal overflow, no console
  errors, calculator results update, language toggle changes all visible text, pair selector
  lists all 27 pairs, currency USD/IDR recalculates.
- Before finishing a change: run syntax + formula checks + dictionary parity + serve and check
  the touched page; fix what fails.

## Conventions

- Docs are written in Indonesian; UI is bilingual EN (default) and ID.
- Keep everything client-side; no paid external APIs, no server database, no heavy JS
  frameworks (Lighthouse target ≥ 95).
- New instruments go in `data/instruments.json` only, following the existing object shape
  (include `name_id`; add `samplePrice` for crypto).
- New languages extend `assets/js/i18n.js` keeping all keys used in `en` (and update the
  inline HTML fallback text for any changed key).
- Math stays in `core-math.js` as pure functions; validate inputs to avoid `NaN`, `Infinity`,
  or negative outputs. Numbers are formatted `en-US` in both languages; dates in history follow
  the active locale.
- Every `tools/*.html` page needs a 700–1000 word guide, matched `FAQPage` JSON-LD (EN text
  equal to the `<details>` fallback and `en` dictionary), and `SoftwareApplication` JSON-LD.
- Design constraints (`design_system_ui_ux_prd.md`): dark palette, tabular-nums for numbers,
  `44–48px` touch targets, native `<details>` FAQ, ad containers with reserved
  `min-h-[110px]` (banner) / `min-h-[260px]` (sidebar), ≥32px spacing around interactive
  buttons, WCAG AA contrast.
- Keep changes small and focused; follow the style of the surrounding code.
- Never commit secrets or edit lockfiles by hand.

## Pitfalls

- Doc/code drift: `system_architecture_client_side_state.md` shows a *planned* tree and
  mentions `README.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `LICENSE` that do not exist.
- Styling choice: the build uses hand-written tokens/classes in `assets/css/app.css` (not
  Tailwind utility classes from `design_system_ui_ux_prd.md`). Keep it that way.
- URL params take precedence over `localStorage` on load; don't reverse that order.
- History in `localStorage` is capped at 5 entries (FIFO).
- `sessions-clock.js` and the dictionaries use fixed UTC hours with no DST; keep the FAQ
  JSON-LD, `<details>` fallback and both dictionaries in sync with those numbers.
- Canonical/sitemap URLs still use the placeholder domain `tradecalc-open.example`.
- `data-i18n` values without a dictionary entry render the key name as page text.
- Not a git repository: `git status`/`git log` fail until one is initialized.
- Ignore `design_system_ui_ux_prd.md:Zone.Identifier` (Windows download metadata, empty).
