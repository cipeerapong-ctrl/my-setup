# My Setup — the owner's own trading system, as a study site

Static site (vanilla HTML/CSS/JS, classic scripts on `window.TJR`, no modules, no build). Three pages: guide
(`index.html`), scenario library (`scenarios.html`), decision drills (`practice.html`). Chart engine and
ns/rng/sessions/gen copied from the TJR Liquidity site (D:\All-Websites\tjr-liquidity); `overlays.js` adds level
kinds `sl`/`tp` and a `text` field on `bos`.

## Content rule
- Every teaching fact comes from `docs/system.md`. Change that file first, then the page.
- TJR facts carry a timestamp chip (table in system.md); the owner's own methods carry the badge `วิธีของผม`;
  a fact no clip states that is not the owner's method gets `คลิปไม่ได้ระบุ`.
- Thai, plain and casual, short; trading terms in English. Not investment advice; charts are simulated.

## Charts
- Scenarios are scripted with `TJR.build` (assets/js/core/build.js): moves return bar indices; overlays and
  steps are built from those indices, never hard-coded. G1 in `assets/js/data/go.js` is the model.
- `node tests/check.mjs` must pass (valid candles, real FVG gaps, steps in order, images exist).

## Run
`python -m http.server 8790 -d D:/All-Websites/my-setup` → http://localhost:8790 (preview config "my-setup").

## Conventions
- Prices tick 0.25; times ET on winter dates (EST); chart readout shows ET + Thai.
- localStorage keys prefixed `mysetup.`, always in try/catch; the site works without storage.
- Dark terminal look, never violet; `prefers-reduced-motion` jumps instead of playing.
- Public since 2026-12-17: repo github.com/cipeerapong-ctrl/my-setup, live on GitHub Pages
  (https://cipeerapong-ctrl.github.io/my-setup/) from `master`. The owner chose public with the real trade
  screenshots in `assets/img/trades/`; never add screenshots that show an account number or balance.
  Commit email is the GitHub no-reply. Ask before every push.
