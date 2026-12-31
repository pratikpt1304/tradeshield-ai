# Product spec

Stack: Vite, React, TypeScript, Tailwind, Firebase Web SDK, Vitest, Playwright.

## Screens (bottom bar on mobile, sidebar on desktop)
1. Check (home): instrument, buy/sell, entry, stop, target, lots on one screen. Results update live. One button: Save receipt.
2. Journal: list of receipts, add outcome and emotion in one tap, CSV import.
3. Insights: exposure by currency, behaviour flags, drawdown chart.
4. Learn: leverage, margin, spread, gap risk, unauthorised-platform warning signs, economic event explainers.
5. Settings: theme (system/light/dark), daily loss, exposure and trade limits, cooling-off.

## Fewer clicks
- Guest sign-in (Anonymous Auth) on first load; Google sign-in optional to keep data.
- Remember last instrument and size. Prefill entry from sample data.
- "Try a demo trade" fills everything in one tap.

## Instruments
USD/INR, EUR/INR, GBP/INR, JPY/INR, EUR/USD, GBP/USD, USD/JPY as learning simulations.
Keep contract size, tick size and quote unit in one config file. Verify them on official NSE pages, record source and date; JPY/INR is quoted per 100 JPY.

## Calculations
- units = lots x contract size (adjusted for quote unit)
- planned loss = |entry - stop| x units x FX rate to INR + costs
- reward = |target - entry| x units x FX rate to INR - costs
- risk:reward = reward / planned loss
- notional = entry x units x FX rate to INR
- Reject a stop or target on the wrong side of entry.
- State that slippage and gaps can make the loss larger.

## Behaviour flags (show the evidence; indicators, not diagnoses)
- Size up after a loss
- More trades today than the user's limit
- New entry within the cooling-off period
- Daily loss or exposure limit breached
- User marked the trade urgent or FOMO

## Receipt
Timestamp, instrument, data status, rationale, assumptions, loss, exposure, warnings, acknowledgement. Download as PDF.

## AI
Firebase AI Logic with the Gemini Developer API and App Check. Check current docs for a supported model. On any error or quota limit, show a built-in template explanation.
