# TradeShield AI — Architecture & Design Decisions

Log of sensible defaults chosen during autonomous build per `AGENTS.md`.

- **Stack**: Vite + React 19 + TypeScript + Tailwind CSS v4 (`@tailwindcss/vite`) + Firebase Web SDK v12 (Hosting, Auth, Firestore, AI Logic) + Vitest + Playwright + Recharts + `jspdf` + `lucide-react`.
- **Firebase plan**: Spark (free tier) only — no Cloud Functions, no Blaze-only services.
- **No external backend**: All calculations and behaviour flags run deterministically in plain TypeScript (`src/lib/calc.ts`, `src/lib/behaviour.ts`).
- **Offline / unconfigured resilience**: When Firebase Web config env vars (`VITE_FIREBASE_*`) are not set, the app runs seamlessly in local-only paper-trading mode using `localStorage` persistence so the full UX, tests, and demos always work without blocking. When configured, Auth (Anonymous + optional Google) and Firestore sync user-owned documents under `users/{uid}/...`.
- **Contract specs source**: Official NSE Currency Derivatives specifications verified via web search on 2026-12-31 (`nseindia.com` currency & cross-currency product pages):
  - `USD/INR`: 1,000 USD, tick 0.0025 INR, quote unit 1
  - `EUR/INR`: 1,000 EUR, tick 0.0025 INR, quote unit 1
  - `GBP/INR`: 1,000 GBP, tick 0.0025 INR, quote unit 1
  - `JPY/INR`: 100,000 JPY, tick 0.0025 INR, quote unit 100 (quoted per 100 JPY, so price multiplier adjusts units ÷ 100)
  - `EUR/USD`: 1,000 EUR, tick 0.0001 USD, quote unit 1
  - `GBP/USD`: 1,000 GBP, tick 0.0001 USD, quote unit 1
  - `USD/JPY`: 1,000 USD, tick 0.01 JPY, quote unit 1
- **Price labels**: Every displayed price/FX rate is explicitly labeled `Sample`, `Historical`, or `Simulated`. No live broker feeds.
- **Costs default**: Editable round-trip spread/brokerage/statutory cost estimate in INR (defaults to realistic sample estimates per pair/lot, clearly marked simulated).
- **AI Explanation**: Uses Firebase AI Logic (`firebase/ai`, Gemini Developer API backend, model `gemini-2.5-flash`) with optional App Check. Always falls back cleanly to a built-in deterministic template explanation on error, quota limit, missing config, or when toggled off. AI never computes numbers or overrides limits.
- **Receipt PDF**: Generated client-side using `jspdf` so it works offline on the Spark plan without any server.
- **Design**: Apple-inspired frosted glass aesthetic (no Apple logos or assets), pearl white `#F7F5F0` light theme & `#0B0D12` dark theme, blurred gradient blobs, `#0A6CFF` accent, `tabular-nums` for financial figures, 44px minimum touch targets, `prefers-reduced-motion` and `prefers-reduced-transparency` fallbacks.
- **Firestore rules**: Strict per-user ownership (`request.auth != null && request.auth.uid == userId`) on `users/{userId}` and subcollections (`receipts`, `settings`, `meta`). Default deny everything else.
