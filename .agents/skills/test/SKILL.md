---
name: test
description: Test TradeShield AI, including in the built-in browser.
---
1. Run type check, lint, Vitest and production build.
2. Test Firestore rules on the emulator: user A cannot read or write user B's data; signed-out access fails.
3. Playwright: guest entry, demo trade, save receipt, see it in Journal, CSV import, limit warning, theme switch.
4. Open the app in the built-in browser. Click through every screen at 390px and 1440px, in light and dark. Check console errors, contrast, overflow, empty and error states, AI off.
5. Fix every issue and repeat until clean.
6. Write TEST_REPORT.md with real results and screenshots. List anything untested.
