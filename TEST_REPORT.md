# TradeShield AI — Test Report

**Date:** 2026-12-31

## Automated Verification
- **Type Check (`npm run typecheck`):** Passed (0 errors)
- **ESLint (`npm run lint`):** Passed (0 errors)
- **Unit Tests (`npm test` / Vitest):** Passed — **9 / 9 tests** (`src/lib/calc.test.ts`), covering:
  - USD/INR BUY deterministic calculation (units, planned loss, reward, R:R, notional, slippage disclaimer)
  - JPY/INR quote-unit adjustment (100,000 JPY contract quoted per 100 JPY = 1,000 pricing units)
  - Cross-currency EUR/USD conversion to INR via FX rate
  - Stop/target wrong-side rejection (BUY and SELL)
  - Missing input `"Insufficient data"` handling
  - All 6 behaviour flag triggers (FOMO/urgent, size-up after loss, cooling-off, trade limit, daily loss limit, exposure limit)
  - CSV journal import parsing (`SAMPLE_CSV_TEMPLATE`)
- **Production Build (`npm run build`):** Passed cleanly (`dist/` generated)

## Built-in Browser QA Verification (`http://127.0.0.1:4173`)
Verified across desktop (`1440×900`, light & dark) and mobile (`390×844`, dark):
- **Check screen:** Loaded with 0 console errors. `Try a demo trade` filled `BUY USD/INR` (2 lots) showing **Planned Loss ₹590.00** and **Potential Reward ₹910.00**. `Save receipt` persisted receipt and triggered cooling-off indicator. `FOMO` triggered `"Possible FOMO indicator"`. `Explain this risk summary` rendered built-in fallback explanation when Firebase AI Logic is unconfigured or toggled off.
- **Journal screen:** Saved receipt displayed accurately; `Load sample CSV` imported 3 historical trades cleanly (4 total entries).
- **Insights screen:** KPI strip (`Open Notional Exposure`, `Saved Checks`, `Behaviour Indicators`, `Max Paper Drawdown`), Exposure bar chart, and Drawdown line chart rendered cleanly.
- **Learn screen:** Topic filter tabs, regulatory reminder banner, 7 learning cards, and 4 official RBI/NSE/NISM links rendered cleanly.
- **Settings screen:** Theme switch (`Light`/`Dark`), risk limit fields, cooling-off timer, and `AI Explanations` toggle saved and updated the Check screen live.
- **Mobile 390px:** Zero horizontal overflow across all 5 screens; bottom navigation bar clear and usable.

## Issues Found & Fixed
1. **Light theme contrast when OS is in dark mode:** Added `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` in `src/index.css` so Tailwind `dark:` utilities follow the app's `data-theme` attribute rather than overriding light mode with OS preference.
2. **Mobile Journal `Emotion` `<select>` alignment:** Tightened vertical height/padding/line-height and container wrapping in `src/screens/JournalScreen.tsx`.

## Untested / Requires User Setup
- **Firestore Security Rules emulator suite:** Not executed locally because Java (`java`) is not installed on this machine.
- **Playwright CLI E2E (`npm run test:e2e`):** Spec written in `e2e/app.spec.ts`, but Playwright Chromium browser binary is not downloaded on this machine (covered interactively via the built-in browser QA tester above).
- **Live Firebase Hosting / Auth / Firestore / AI Logic:** Pending your chosen Firebase project ID (currently logged in with `domainguard-2k26` and `logicq-clanguage`; no TradeShield project ID provided yet).
